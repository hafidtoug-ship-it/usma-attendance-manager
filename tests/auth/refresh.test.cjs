const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const script=between('async function sbAuth(', '/* --- liaison automatique')+between('let authRefreshEnCours=null;', '/* Relance le jeton');
const expired={status:401,ok:false,text:async()=>JSON.stringify({message:'JWT expired'})},response=(data)=>({status:200,ok:true,text:async()=>JSON.stringify(data)});
function fixture(handler){
 const session={access_token:'old',refresh_token:'r1',user:{id:'coach'}},map=new Map([['coachpro_session',JSON.stringify(session)]]);
 const calls=[],c=vm.createContext({AUTH_STORAGE:'coachpro_session',maSession:session,authGeneration:1,location:{hostname:'hafidtougbasket.vercel.app'},SUPABASE_URL:'https://mock.invalid',SUPABASE_KEY:'public',Headers,toast(){},localStorage:{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)},fetch:async(url,opt)=>{calls.push({url,opt});return handler(url,opt,c);}});
 vm.runInContext(script,c);return {c,map,calls};
}
const fresh={access_token:'new',refresh_token:'r2',user:{id:'coach'}};
test('expired requests with explicit headers retry once using the fresh bearer token, preserving other headers',async()=>{
 const f=fixture((url,opt)=>url.includes('grant_type=refresh_token')?response(fresh):new Headers(opt.headers).get('Authorization')==='Bearer new'?response([{ok:1}]):expired);
 const a=await f.c.sbAuth('/rest/v1/players',{headers:{...f.c.authHeaders(),Prefer:'return=representation'}});
 assert.equal(a[0].ok,1);assert.equal(f.calls.length,3);
 assert.equal(new Headers(f.calls[2].opt.headers).get('Prefer'),'return=representation');
});
test('parallel expired requests share one refresh, all retry with the new token',async()=>{
 let refreshes=0;const f=fixture(async(url,opt)=>{
  if(url.includes('refresh_token')){refreshes++;await new Promise(r=>setTimeout(r,15));return response(fresh);}
  return new Headers(opt.headers).get('Authorization')==='Bearer new'?response({ok:1}):expired;
 });
 const out=await Promise.all(Array.from({length:8},()=>f.c.sbAuth('/rest/v1/players',{headers:f.c.authHeaders()})));
 assert.equal(refreshes,1);assert.equal(out.filter(x=>x.ok).length,8);
});
test('refresh result after sign-out never resurrects session or retries request',async()=>{
 let resolve;const f=fixture((url)=>url.includes('refresh_token')?new Promise(r=>{resolve=r;}):expired);
 const pending=f.c.authRenouveler(true);
 f.c.authGeneration++;f.c.maSession=null;f.map.delete('coachpro_session');
 resolve(response(fresh));assert.equal(await pending,false);assert.equal(f.c.maSession,null);assert.equal(f.map.has('coachpro_session'),false);
});
test('token refresh endpoint 401 does not recursively renew; mismatched user is rejected',async()=>{
 const f=fixture(()=>expired);assert.equal(await f.c.authRenouveler(true),false);assert.equal(f.calls.length,1);
 const bad=fixture(()=>response({...fresh,user:{id:'another'}}));assert.equal(await bad.c.authRenouveler(true),false);assert.equal(bad.c.maSession.access_token,'old');
});
test('preview cannot contact Supabase and sign-out invalidates generation',async()=>{
 const f=fixture(()=>response({}));f.c.location.hostname='preview.vercel.app';await assert.rejects(f.c.sbAuth('/rest/v1/players'),/test isolé/);assert.equal(f.calls.length,0);
 assert.match(html,/function authDeconnexion\(partout = false\) \{\s*\+\+authGeneration/);
});
