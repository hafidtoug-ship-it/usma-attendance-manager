/* Run: node --test tests/offline/offline.test.cjs (from repository root). */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=fs.existsSync(path.join(__dirname,'offline-core.js'))?__dirname:path.resolve(__dirname,'../..');
const file=n=>fs.readFileSync(path.join(base,n),'utf8');
const storage=new Map([['business-data','preserve']]);
global.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
vm.runInThisContext(file('offline-core.js'));
const C=global.CoachOffline;
const scope={owner:'11111111-1111-4111-a111-111111111111',club:'22222222-2222-4222-a222-222222222222',team:'33333333-3333-4333-a333-333333333333',role:'player'};
function sample(){const t=Date.now();return {...scope,version:1,club_name:'Club fictif',team_name:'Équipe fictive',created_at:t,expires_at:t+C.TTL,from_date:'2026-12-29',to_date:'2027-01-12',sessions:[{date:'2026-12-30',time:'18:00',title:'Séance test',location:'Salle fictive'}],matches:[{date:'2027-01-01',opponent:'Test adversaire',venue:'Extérieur'}]};}
const pass='Une phrase secrète test 42';
test('Chiffrement, validation stricte, expiration, intégrité, renouvellement du même périmètre',async()=>{
 const s=sample(),e=await C.seal(s,pass);C.write(e);
 assert(!JSON.stringify(e).includes('Salle fictive'));assert(!JSON.stringify(e).includes(scope.owner));
 const opened=await C.unlock(C.read(),pass);assert.deepEqual(opened.snapshot,s);assert.equal(opened.key.extractable,false);
 await assert.rejects(C.unlock(e,'Mauvaise phrase secrète'));
 await assert.rejects(C.unlock({...e,scope_tag:'A'.repeat(43)},pass));
 await assert.rejects(C.unlock({...e,expires_at:Date.now()-1,created_at:Date.now()-1-C.TTL},pass));
 assert.throws(()=>C.validate({...s,medical:'private'}));assert.throws(()=>C.validate({...s,sessions:[{...s.sessions[0],note:'private'}]}));
 await assert.rejects(C.reseal({...sample(),club:'44444444-4444-4444-a444-444444444444'},e,opened.key));
 const newer=sample();newer.sessions[0].title='Mis à jour';
 const n=await C.reseal(newer,e,opened.key);assert.notEqual(n.iv,e.iv);assert.deepEqual((await C.unlock(n,pass)).snapshot,newer);
 const old=localStorage.getItem(C.KEY),set=localStorage.setItem;localStorage.setItem=()=>{throw Error('Quota');};assert.throws(()=>C.write(n));localStorage.setItem=set;assert.equal(localStorage.getItem(C.KEY),old);
 C.clear();assert.equal(localStorage.getItem('business-data'),'preserve');
});
test('Service worker: cache dédié, navigation hors réseau, pas de cache auth ni API, push préservé',async()=>{
 const handlers={},writes=[],cache={match:async p=>({ok:true,cached:p}),put:async(p)=>writes.push(p),addAll:async p=>{assert(p.includes('/offline.html')&&p.includes('/offline-view.js')&&p.includes('/offline-core.js'));}};
 let offline=false,notification;
 const ctx={URL,Response,caches:{open:async()=>cache,match:async p=>cache.match(p),keys:async()=>[]},fetch:async()=>{if(offline)throw Error('offline');return new Response('html',{headers:{'content-type':'text/html'}});},self:{location:{origin:'https://hafidtougbasket.vercel.app'},addEventListener:(k,f)=>handlers[k]=f,skipWaiting:()=>{},registration:{showNotification:async(t,n)=>notification=n},clients:{claim:()=>{}}}};
 vm.runInNewContext(file('sw.js'),ctx);
 let wait;handlers.install({waitUntil:p=>wait=p});await wait;
 async function nav(p){let result,pending=[];handlers.fetch({request:{method:'GET',url:ctx.self.location.origin+p,mode:'navigate'},respondWith:p=>result=p,waitUntil:p=>pending.push(p)});const v=await result;await Promise.all(pending);return v;}
 await nav('/offline.html');await nav('/');assert.deepEqual(writes,['/offline.html','/']);offline=true;
 assert.equal((await nav('/')).cached,'/offline.html');assert.equal((await nav('/offline.html')).cached,'/offline.html');assert.equal(await nav('/api/private'),undefined);
 handlers.push({data:{json:()=>({type:'coachpro',test:true})},waitUntil:p=>wait=p});await wait;assert.match(notification.body,/test/);
 handlers.message({data:{type:'COACHPRO_OFFLINE_CHECK'},ports:[{postMessage:v=>assert(v.ready)}],waitUntil:p=>wait=p});await wait;
});
test('Préparation: opt-in, seul RPC read-only, ancienne copie conservée sur panne/changement de compte',async()=>{
 const elements=new Map();function el(id){if(!elements.has(id))elements.set(id,{value:'',checked:false,style:{},addEventListener(){}});return elements.get(id);}
 const original=await C.seal(sample(),pass);C.write(original);const old=localStorage.getItem(C.KEY);
 let current={uid:scope.owner,club:scope.club,team:scope.team,player:true},mode='fail',calls=0;
 const context={document:{getElementById:el},window:{addEventListener(){}},navigator:{onLine:true,serviceWorker:{controller:{postMessage(_,ports){ports[0].postMessage({type:'COACHPRO_OFFLINE_READY',ready:true});}}}},MessageChannel:require('node:worker_threads').MessageChannel,setTimeout,clearTimeout,crypto,AbortSignal,localStorage,CoachOffline:C,ntScope:()=>current,maSession:{user:{id:scope.owner}},estJoueuse:()=>true,confirm:()=>true,authHeaders:()=>({}),sbAuth:async(p,o)=>{calls++;assert.equal(p,'/rest/v1/rpc/coachpro_offline_schedule');assert.equal(JSON.parse(o.body).p_team_id,scope.team);if(mode==='fail')throw Error('network');if(mode==='change')current=null;return sample();}};
 const index=fs.existsSync(path.join(base,'index.html'))?file('index.html'):file('offline-app.js');let code=index.includes('/* Offline copy:')?index.slice(index.indexOf('/* Offline copy:'),index.indexOf('function renderPlanning()',index.indexOf('/* Offline copy:'))>0?index.indexOf('function renderPlanning()',index.indexOf('/* Offline copy:')):undefined):index;
 vm.createContext(context);vm.runInContext(code,context);
 const submit=()=>vm.runInContext('ofPrepare({preventDefault(){}})',context);
 const fill=()=>{el('ofPass').value=pass;el('ofConfirm').value=pass;el('ofConsent').checked=true;};
 await submit();assert.equal(calls,0);fill();await submit();assert.equal(localStorage.getItem(C.KEY),old);assert.equal(calls,1);
 mode='change';fill();await submit();assert.equal(localStorage.getItem(C.KEY),old);
 current={uid:scope.owner,club:scope.club,team:scope.team,player:true};mode='success';fill();await submit();assert.notEqual(localStorage.getItem(C.KEY),old);
 vm.runInContext('ofSignOut()',context);assert.equal(localStorage.getItem(C.KEY),null);assert.equal(localStorage.getItem('business-data'),'preserve');
});
test('Lecteur hors ligne: aucun appel réseau, actualisation autorisée, verrouillage et révocation',async()=>{
 const nodes=new Map(),win={},doc={};function el(id){if(!nodes.has(id))nodes.set(id,{hidden:false,disabled:false,value:'',_text:'',children:[],handlers:{},get textContent(){return this._text;},set textContent(v){this._text=v;this.children=[];},append(...v){this.children.push(...v);},addEventListener(k,f){this.handlers[k]=f;}});return nodes.get(id);}
 const orig=await C.seal(sample(),pass);C.write(orig);localStorage.setItem('coachpro_session',JSON.stringify({access_token:'test-token'}));
 let calls=[],mode='success',n={onLine:false},newer=sample();
 const context={CoachOffline:C,document:{getElementById:el,createElement:()=>el('new-'+nodes.size),addEventListener:(k,f)=>doc[k]=f},window:{addEventListener:(k,f)=>win[k]=f},navigator:n,localStorage,location:{hostname:'hafidtougbasket.vercel.app'},AbortSignal,confirm:()=>true,setInterval(){},fetch:async(url,opt)=>{calls.push([url,opt.method||'GET']);if(mode==='deny')return {ok:false,status:403,json:async()=>({code:'42501'})};return {ok:true,json:async()=>url.endsWith('/auth/v1/user')?{id:scope.owner}:newer};}};
 vm.runInNewContext(file('offline-view.js'),context);
 async function unlock(){el('ovPassword').value=pass;await el('ovForm').handlers.submit({preventDefault(){}});}
 await unlock();assert.equal(calls.length,0);assert.match(el('ovTeam').textContent,/Club fictif/);assert.equal(el('ovUnlocked').hidden,false);
 el('ovLock').handlers.click();assert.equal(el('ovTeam').textContent,'');
 n.onLine=true;await unlock();assert.deepEqual(calls.map(x=>x[1]),['GET','POST']);assert.match(calls[1][0],/coachpro_offline_schedule$/);assert.match(el('ovRefreshStatus').textContent,/actualisée/);
 el('ovLock').handlers.click();mode='deny';await unlock();assert.equal(C.read(),null);assert.equal(el('ovTeam').textContent,'');assert.equal(el('ovUnlocked').hidden,true);
 localStorage.removeItem('coachpro_session');
});
