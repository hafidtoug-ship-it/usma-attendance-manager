const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),{webcrypto}=require('node:crypto');
const html=fs.readFileSync('index.html','utf8'),script=html.slice(html.indexOf('const AUTH_GOOGLE_PENDING'),html.indexOf('/* --- connexion --- */'));
const ORIGIN='https://hafidtougbasket.vercel.app';
function fixture(){
 const storage=new Map(),calls=[],status={};
 const loc={hostname:'hafidtougbasket.vercel.app',origin:ORIGIN,pathname:'/',href:ORIGIN+'/',assign:v=>loc.destination=v};
 const c=vm.createContext({location:loc,window:{location:loc},URL,URLSearchParams,crypto:webcrypto,TextEncoder,btoa,Date,Uint8Array,Number,SUPABASE_URL:'https://test.supabase.co',SUPABASE_KEY:'public',AUTH_STORAGE:'session',authGeneration:1,localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)||null,removeItem:k=>storage.delete(k)},document:{title:'Coach',getElementById:()=>status},history:{replaceState:(a,b,v)=>{loc.href=ORIGIN+v;}},sbAuth:async(path,opt)=>{calls.push({path,opt});return path.includes('/user')?{id:'same-id'}:{access_token:'test-token',refresh_token:'test-refresh',user:{id:'same-id'}}}});
 vm.runInContext(script,c);return {c,storage,loc,calls,status};
}
test('Google OAuth uses one-time S256 PKCE and same-origin callback; tokens absent from URL',async()=>{
 const f=fixture();await f.c.authDemarrerGoogle();const url=new URL(f.loc.destination),pending=JSON.parse(f.storage.get('coachpro_google_pkce_v1'));assert.equal(url.searchParams.get('provider'),'google');assert.equal(url.searchParams.get('code_challenge_method'),'s256');assert.equal(url.searchParams.get('redirect_to'),ORIGIN+'/');assert.equal(url.searchParams.get('code_challenge'),Buffer.from(await webcrypto.subtle.digest('SHA-256',new TextEncoder().encode(pending.verifier))).toString('base64url'));assert(!url.href.includes(pending.verifier));
 f.loc.href=ORIGIN+'/?code=fixture-code';assert(await f.c.authLireRetourOAuth());assert.equal(f.calls[0].path,'/auth/v1/token?grant_type=pkce');assert.deepEqual(JSON.parse(f.calls[0].opt.body),{auth_code:'fixture-code',code_verifier:pending.verifier});assert(!f.storage.has('coachpro_google_pkce_v1'));assert.equal(f.loc.href,ORIGIN+'/');assert.equal(JSON.parse(f.storage.get('session')).user.id,'same-id');
 f.loc.href=ORIGIN+'/?code=fixture-code';assert.equal(await f.c.authLireRetourOAuth(),false);assert.equal(f.calls.length,1);
});
test('unexpected, expired or canceled callback does not overwrite an existing account, previews blocked',async()=>{
 const f=fixture();f.storage.set('session','keep');f.loc.href=ORIGIN+'/#access_token=foreign&refresh_token=foreign';assert.equal(await f.c.authLireRetourOAuth(),false);assert.equal(f.storage.get('session'),'keep');
 await f.c.authDemarrerGoogle();const p=JSON.parse(f.storage.get('coachpro_google_pkce_v1'));p.created-=11*60*1000;f.storage.set('coachpro_google_pkce_v1',JSON.stringify(p));f.loc.href=ORIGIN+'/?code=expired';assert.equal(await f.c.authLireRetourOAuth(),false);assert.equal(f.calls.length,0);
 await f.c.authDemarrerGoogle();f.loc.href=ORIGIN+'/?error=access_denied';assert.equal(await f.c.authLireRetourOAuth(),false);assert.equal(f.storage.get('session'),'keep');assert(!f.loc.href.includes('error'));
 f.loc.hostname='preview.vercel.app';await assert.rejects(f.c.authDemarrerGoogle(),/previews/);
});
test('existing signup confirmation links still verify with Auth server',async()=>{const f=fixture();f.loc.href=ORIGIN+'/#access_token=code&refresh_token=r&type=signup';assert(await f.c.authLireRetourOAuth());assert.equal(f.calls[0].path,'/auth/v1/user');assert.equal(JSON.parse(f.storage.get('session')).user.id,'same-id');});
