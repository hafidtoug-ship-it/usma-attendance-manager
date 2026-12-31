const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const h=fs.readFileSync('index.html','utf8');
const logout=h.slice(h.indexOf('function authDeconnexion('),h.indexOf('function estConnecte()'));
const handlers=h.slice(h.indexOf("  document.getElementById('authRetour').addEventListener"),h.indexOf('/* --- démarrage de l\'authentification --- */')).trim().replace(/\}\s*$/,'');
function fixture(accept=false,fail=false){
 const calls=[],removed=[],messages=[],listeners={},inputs={};const noop=()=>{};
 const ctx=vm.createContext({maSession:{user:{id:'test'}},authGeneration:1,AUTH_GOOGLE_PENDING:'pkce',AUTH_STORAGE:'session',authMinuteur:null,clearInterval:noop,
  localStorage:{removeItem:k=>removed.push(k)},authHeaders:()=>({origin:'original'}),sbAuth:async(...a)=>{calls.push(a);if(fail)throw Error('offline')},
  authRetourMessage:t=>messages.push(t),document:{getElementById:id=>inputs[id]??={value:'fixture',addEventListener:(n,f)=>listeners[id]=f}},
  estConnecte:()=>!!ctx.maSession,confirm:()=>accept,fermerEcranAuth:()=>messages.push('closed'),ntPushSignOut:()=>messages.push('push cleared'),
  afficherModeEcranAuth:noop,majEcranAuth:noop,toast:noop,tacticIdentityReset:noop,ofSignOut:noop,reinitialiserIdentiteClub:noop,vaClear:noop,scoutClear:noop,briefClear:noop,decisionClear:noop,planProClear:noop,viderPilotage:noop});
 vm.runInContext(logout+'\n'+handlers,ctx);return {calls,removed,messages,listeners,inputs,ctx};
}
test('local logout only targets the current session and clears the local account fields',async()=>{
 const f=fixture();f.listeners.authDeconnexion();assert.equal(f.calls.length,1);assert.equal(f.calls[0][0],'/auth/v1/logout?scope=local');
 assert.equal(f.calls[0][1].method,'POST');assert.equal(f.calls[0][2],true);assert.equal(f.inputs.authPwd.value,'');assert.equal(f.inputs.authEmail.value,'');assert.equal(f.ctx.maSession,null);
 assert.deepEqual(f.removed,['pkce','session']);assert(f.messages.includes('push cleared'));
 const g=fixture();g.ctx.authDeconnexion();assert.equal(g.calls[0][0],'/auth/v1/logout?scope=local');
});
test('back and cancelled global sign-out leave all sessions and push intact',()=>{
 const f=fixture();f.listeners.authRetour();f.listeners.authDeconnexionTous();assert.deepEqual(f.messages,['closed']);assert(f.ctx.maSession);assert(!f.calls.length);assert(!f.removed.length);
});
test('explicit global sign-out requires confirmation and reports server failure accurately',async()=>{
 const f=fixture(true,true);f.listeners.authDeconnexionTous();await new Promise(r=>setImmediate(r));assert.equal(f.calls[0][0],'/auth/v1/logout?scope=global');assert.match(f.messages.at(-1),/pas confirmé/);
 const g=fixture(true);g.listeners.authDeconnexionTous();await new Promise(r=>setImmediate(r));assert.match(g.messages.at(-1),/confirmée par le serveur/);
});
test('a late response cannot affect a new session',async()=>{
 const f=fixture(true,true);f.listeners.authDeconnexionTous();f.ctx.authGeneration++;f.ctx.maSession={user:{id:'new'}};await new Promise(r=>setImmediate(r));assert.deepEqual(f.messages,['push cleared']);
});
