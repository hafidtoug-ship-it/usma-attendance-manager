// RFC 8291 (aes128gcm) and RFC 8292 (VAPID). Only standard WebCrypto and fetch.
const enc = new TextEncoder();
export function b64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
export function decode(s) {
  if (typeof s !== 'string' || !/^[A-Za-z0-9_-]+$/.test(s)) throw Error('invalid base64url');
  return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)), c=>c.charCodeAt(0));
}
function concat(...parts) {
  const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let pos=0;
  for(const p of parts){out.set(p,pos);pos+=p.length;}return out;
}
async function hmac(key,data){
  const k=await crypto.subtle.importKey('raw',key,{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC',k,data));
}
async function expand(prk,info,len){
  return (await hmac(prk,concat(info,new Uint8Array([1])))).slice(0,len);
}
export function endpointURL(endpoint){
  const u=new URL(endpoint);
  const h=u.hostname;
  if(endpoint.length>2048||u.protocol!=='https:'||u.port||u.username||u.password||u.hash
    ||!(['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'].includes(h)||/^[a-z0-9-]+\.push\.apple\.com$/.test(h))
    ||u.pathname==='/')throw Error('unsupported push provider');
  return u;
}
export async function generateVapid(){
  const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  return {public_key:b64url(await crypto.subtle.exportKey('raw',pair.publicKey)),private_jwk:await crypto.subtle.exportKey('jwk',pair.privateKey)};
}
export async function preparePush(device,keys,nowMs=Date.now()){
  const u=endpointURL(device.endpoint),ua=decode(device.p256dh),auth=decode(device.auth);
  if(ua.length!==65||ua[0]!==4||auth.length!==16)throw Error('invalid subscription');
  const peer=await crypto.subtle.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[]);
  const pair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const as=new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey));
  const shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:peer},pair.privateKey,256));
  const prkKey=await hmac(auth,shared);
  const ikm=await expand(prkKey,concat(enc.encode('WebPush: info\0'),ua,as),32);
  const salt=crypto.getRandomValues(new Uint8Array(16)),prk=await hmac(salt,ikm);
  const cek=await expand(prk,enc.encode('Content-Encoding: aes128gcm\0'),16);
  const nonce=await expand(prk,enc.encode('Content-Encoding: nonce\0'),12);
  const aes=await crypto.subtle.importKey('raw',cek,{name:'AES-GCM'},false,['encrypt']);
  // Never transmit club, player, title, match, attendance, or personal details.
  const body=enc.encode(JSON.stringify({type:'coachpro',test:device.test===true}));
  const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},aes,concat(body,new Uint8Array([2]))));
  const rs=new Uint8Array(4);new DataView(rs.buffer).setUint32(0,4096);
  const record=concat(salt,rs,new Uint8Array([as.length]),as,encrypted);
  const jwtHeader=b64url(enc.encode(JSON.stringify({typ:'JWT',alg:'ES256'})));
  const jwtPayload=b64url(enc.encode(JSON.stringify({aud:u.origin,exp:Math.floor(nowMs/1000)+3600,sub:'https://hafidtougbasket.vercel.app/'})));
  const unsigned=jwtHeader+'.'+jwtPayload;
  const signer=await crypto.subtle.importKey('jwk',keys.private_jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  const sig=new Uint8Array(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},signer,enc.encode(unsigned)));
  if(sig.length!==64||decode(keys.public_key).length!==65)throw Error('invalid VAPID key');
  return {url:u.href,headers:{Authorization:'vapid t='+unsigned+'.'+b64url(sig)+', k='+keys.public_key,
    'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:'3600',Urgency:'normal',Topic:'coachpro-notifications'},body:record};
}
export async function sendPush(device,keys,fetcher=fetch){
  const request=await preparePush(device,keys);
  const r=await fetcher(request.url,{method:'POST',headers:request.headers,body:request.body,redirect:'error',signal:AbortSignal.timeout(9000)});
  // Do not record provider bodies (can contain capability URLs or sensitive metadata).
  try{await r.body?.cancel();}catch{}
  return r.status;
}
