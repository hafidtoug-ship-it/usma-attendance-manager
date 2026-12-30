const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const scope={uid:'u',club:'c',team:'t'},id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const cx=vm.createContext({syncReadCurrent:()=>true,syncWriteScope:()=>scope,ldUuid:x=>typeof x==='string'&&x.length===36,toast(){},num:x=>Number(x)||0,matchHasStatValues:x=>Number(x?.ptsDirect)>0,clearTimeout(){},calSyncTimer:null,calSyncPousser:async()=>true});
vm.runInContext(part('function planningKey','$(\'#btnGenerateWeek\').addEventListener')+part('async function synchroniserSeancePlanning','/* Fiches de préparation')+part('function planProDateOk','function planProSunday')+part('function matchCanReset','$(\'#btnResetLive\').addEventListener')+part('function convocationCandidates','function initConvocationUI'),cx);
test('weekly schedule starts on requested day, five days, multiweek, deduplicates exact slots',()=>{
 let k=0;const r=cx.planningWeekItems([{date:'2027-01-03',heure:'15:00',type:'Séance'}],'2027-01-03',2,[0,1,2,3,4],'15:00','Salle','Thème',()=>String(++k));assert.equal(r.length,9);assert.equal(r[0].date,'2027-01-04');assert.equal(r.at(-1).date,'2027-01-14');assert.throws(()=>cx.planningWeekItems([],'2027-02-31',1,[0],'','',''));
});
test('planning publication stops on scope switch and calendar failure',async()=>{
 let count=0;cx.calSyncPousser=async()=>false;cx.synchroniserSeancePlanning=async()=>{count++;return true;};const r=await cx.publishPlanningItems([{},{}],scope);assert.equal(r.confirmed,0);assert.equal(count,0);
 cx.calSyncPousser=async()=>true;cx.synchroniserSeancePlanning=async()=>{count++;cx.syncReadCurrent=()=>false;return true;};const q=await cx.publishPlanningItems([{},{}],scope);assert.equal(q.confirmed,1);assert.equal(count,1);cx.syncReadCurrent=()=>true;vm.runInContext(part('async function synchroniserSeancePlanning','/* Fiches de préparation'),cx);
});
test('actual planning writer uses exact scope and stable session UUID, reconciles lost response',async()=>{
 let saved=null,posts=0;cx.syncScopedTable=async(c,path,options)=>{assert.equal(c,scope);if(options?.method==='POST'){posts++;saved=JSON.parse(options.body)[0];throw Error('response lost');}assert.match(path,/club_id=eq.c&team_id=eq.t/);return saved?[saved]:[];};
 const item={id,date:'2027-01-02',heure:'10:00',type:'Séance'};assert.equal(await cx.synchroniserSeancePlanning(item,true,scope),true);assert.equal(saved.id,id);assert.equal(saved.created_by,'u');assert.equal(await cx.synchroniserSeancePlanning(item,true,scope),true);assert.equal(posts,1);
});
test('no reset for archived/recorded zero or historical positive match',()=>{
 assert.equal(cx.matchCanReset({nous:0,eux:0,stats:{}}),true);for(const m of [{nous:1,eux:0},{nous:0,eux:0,stats:{p:{ligneExistante:true}}},{nous:0,eux:0,stats:{p:{statut:'NJ'}}},{nous:0,eux:0,stats:{p:{ptsDirect:4}}}])assert.equal(cx.matchCanReset(m),false);
 assert.doesNotMatch(part("$('#btnResetLive').addEventListener","$('#btnSwap').addEventListener"),/m\.stats\s*=/);
});
test('automatic selection excludes inactive/ unavailable and missing attendance, ranks by measured rate',()=>{
 const p=[{id:'a',actif:true},{id:'b',dispo:false},{id:'c',actif:false},{id:'d'},{id:'e'}];const sums={a:{total:5,taux:80},b:{total:5,taux:100},c:{total:4,taux:100},d:{total:0,taux:null},e:{total:6,taux:90}};
 assert.deepEqual(Array.from(cx.convocationCandidates(p,id=>sums[id]).map(x=>x.id)),['e','a']);
});
test('published/ past calendar removal is blocked and availability uses only scoped column',()=>{
 assert.match(part("$('#planList').addEventListener","/* =========================================================\n   MATCHS"),/item.date<todayISO/);
 assert.match(html,/Créneau déjà publié : retrait bloqué/);
 const f=part('async function modifierDisponibiliteJoueur','async function onEffectifEdit');assert.match(f,/is_available=./);assert.match(f,/JSON.stringify\(\{is_available:desired\}\)/);assert.match(f,/team_members\?team_id/);
});
