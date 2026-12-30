const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const source=part('function espaceCompteActiver(', 'function joueurScope()')+part('function queueEntityKey(', 'async function syncEnregistrerFeuille(')+part('let vidageFileEnCours=false;', '/* --- état du réseau --- */');
const A={uid:'A',club:'USMA',team:'Senior'},B={uid:'B',club:'MCA',team:'Senior'},other={...A,team:'U21'};
function fixture(seed={}){
 const storage=new Map(Object.entries({'coachpro_active_user':'A',...seed})),sent=[],timers=[],notes=[];
 let scope=A;
 const cx=vm.createContext({localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},db:{joueurs:[{nom:'A'}],matchs:[]},DEFAULT_STATE:{joueurs:[],matchs:[]},clearTimeout(){},setTimeout(fn){timers.push(fn)},saveTimer:null,calSyncTimer:null,backupCenter:null,tacticIdentityReset(){},joueurBrouillon:null,majEtatSync(){},toast:m=>notes.push(m),syncReadScope:()=>scope,syncWriteScope:()=>scope,syncReadCurrent:c=>!!c&&c.uid===scope.uid&&c.team===scope.team&&c.club===scope.club,estKine:()=>false,estJoueuse:()=>false,estConnecte:()=>true,maSession:{user:{id:'A'}},joueurScope:()=>scope,joueursEnAttenteScope:()=>[],joueurLegacyAutorise:()=>true,joueurSameScope:(a,b)=>a.uid===b.uid&&a.team===b.team&&a.club===b.club,organisationCourante:{clubName:'USMA'},confirm:()=>false,syncChargerTout:async()=>true,renderJoueursEnAttente(){},renderEffectif(){},renderDashboard(){},syncEnregistrerFeuille:async(d,l,s,m,quiet,time,opts)=>{sent.push({d,opts});return {ok:true}},syncEnregistrerMatch:async(m,quiet,opts)=>{sent.push({id:m.id,opts});return {ok:true}}});
 vm.runInContext(source,cx);
 return {cx,storage,sent,timers,notes,scope:c=>{scope=c;cx.maSession={user:{id:c.uid}}},queue:()=>vm.runInContext('JSON.parse(JSON.stringify(fileAttente))',cx),run:s=>vm.runInContext(s,cx)};
}
test('account switch retains every action and pending flag, no data copied to MCA',()=>{
 const f=fixture({'coachpro_principal_pending':'1'});f.cx.queueStoreAction({type:'feuille',date:'2026-12-30',statuts:{fake:'present'}},A);f.cx.queueStoreAction({type:'match',match:{id:'m1'}},A);
 f.scope(B);f.cx.espaceCompteActiver('B');assert.equal(f.queue().length,0);assert.equal(f.storage.get('coachpro_principal_pending'),undefined);assert.equal(f.cx.db.joueurs.length,0);
 f.scope(A);f.cx.espaceCompteActiver('A');assert.equal(f.queue().length,2);assert.equal(f.storage.get('coachpro_principal_pending'),'1');assert.equal(f.cx.db.joueurs[0].nom,'A');
});
test('asynchronous failed write saved in original owner vault rather than active owner',()=>{
 const f=fixture();f.scope(B);f.cx.espaceCompteActiver('B');f.cx.queueStoreAction({type:'feuille',date:'2026-12-30'},A);assert.equal(f.queue().length,0);
 f.scope(A);f.cx.espaceCompteActiver('A');assert.equal(f.queue().length,1);assert.equal(f.queue()[0].scope.uid,'A');
});
test('replay only exact scope, never sends legacy automatically or on rejected confirmation',async()=>{
 const f=fixture();
 f.cx.queueStoreAction({type:'feuille',date:'active'},A);f.cx.queueStoreAction({type:'feuille',date:'another-team'},other);f.cx.queueStoreAction({type:'feuille',date:'legacy'},null);
 await f.cx.syncViderFile(false);assert.deepEqual(f.sent.map(x=>x.d),['active']);assert.equal(f.queue().length,2);
 await f.cx.syncViderFile(true);assert.equal(f.sent.length,1);
 f.cx.confirm=()=>true;await f.cx.syncViderFile(true);assert.deepEqual(f.sent.map(x=>x.d),['active','legacy']);assert.equal(f.sent[1].opts.scope.team,A.team);assert.equal(f.queue()[0].date,'another-team');
});
test('copy immutable draft, direct success removes only its own pending action; newer write waits behind older',()=>{
 const f=fixture();const action={type:'match',match:{id:'m',stats:{a:1}}};
 const first=f.cx.queuePrepare(action,A,{});assert.equal(first.hold,false);action.match.stats.a=2;
 assert.equal(f.queue()[0].match.stats.a,1);
 const duplicate=f.cx.queuePrepare({type:'match',match:{id:'m',stats:{a:1}}},A,{});assert.equal(duplicate.item,first.item);assert.equal(f.queue().length,1);
 const second=f.cx.queuePrepare(action,A,{});assert.equal(second.hold,true);assert.equal(f.queue().length,2);
 f.cx.queueComplete(first.item,A);assert.equal(f.queue().length,1);assert.equal(f.queue()[0].match.stats.a,2);
});
test('failed older same entity prevents newer overwrite but independent data may sync',async()=>{
 const f=fixture();f.cx.queueStoreAction({type:'match',match:{id:'a',nous:1}},A);f.cx.queueStoreAction({type:'match',match:{id:'a',nous:2}},A);f.cx.queueStoreAction({type:'match',match:{id:'b',nous:3}},A);
 f.cx.syncEnregistrerMatch=async m=>{f.sent.push(m.id);return m.id==='a'?{erreur:'network'}:{ok:true}};
 await f.cx.syncViderFile(false);assert.deepEqual(f.sent,['a','b']);assert.equal(f.queue().length,2);
});
test('guarded write stops when scope changes while request is running; exact attendance confirmation',async()=>{
 const f=fixture();f.cx.sbTable=async()=>{f.scope(other);return [{id:1}]};
 await assert.rejects(f.cx.syncScopedTable(A,'matches'),/modifiée/);
 const expected=[{player_id:'1',status:'late',minutes_late:5}];
 assert.equal(f.cx.syncAttendanceConfirmed(expected,[{player_id:'1',status:'late',minutes_late:5}]),true);
 assert.equal(f.cx.syncAttendanceConfirmed(expected,[{player_id:'1',status:'late',minutes_late:4}]),false);
 assert.equal(f.cx.syncAttendanceConfirmed(expected,[{player_id:'1',status:'present',minutes_late:5}]),false);
});
test('legacy queue without established owner is preserved separately and not replayed to a new account',()=>{
 const f=fixture({'coachpro_active_user':undefined,'coachpro_file_attente':JSON.stringify([{type:'match',match:{id:'old'}}])});
 f.cx.espaceCompteActiver('A');assert.equal(f.queue().length,0);assert.equal(JSON.parse(f.storage.get('coachpro_pending_unassigned'))[0].match.id,'old');
});
