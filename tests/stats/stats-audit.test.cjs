const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const cx=vm.createContext({db:{joueurs:[{id:'a'},{id:'b'}],matchs:[]},num:v=>Number.isFinite(parseFloat(v))?parseFloat(v):0});
vm.runInContext(part('function pts(s)','function renderMatchs()')+part('function matchHasStatValues','const moy = (v, mj)'),cx);
const line={tirs2r:4,tirs2t:8,tirs3r:2,tirs3t:10,lfr:3,lft:4,min:28,boxscoreSaisi:true};
test('team score uses official results; two and three point shots are counted once; incomplete individual totals disclosed',()=>{
 cx.db.matchs=[{date:'2026-12-01',adv:'A',journee:1,nous:35,eux:20,stats:{a:line}},{date:'2026-12-02',adv:'B',journee:2,nous:48,eux:55,stats:{a:{ptsDirect:48}}},{date:'2026-12-03',adv:'C',journee:3,nous:0,eux:0,stats:{a:line}}];
 const t=cx.totauxEquipe();assert.equal(t.points,83);assert.equal(t.pointsSaisis,65);assert.equal(t.encaisses,75);assert.equal(t.v,1);assert.equal(t.defaites,1);assert.equal(t.mj,2);assert.equal(t.t2r,4);assert.equal(t.t3r,2);assert.equal(t.t2t+t.t3t,18);assert.equal(t.ecarts,1);
});
test('same round and distinct opponents not silently merged; GCS/GSC alias still deduplicated',()=>{
 const list=[{date:'2026-12-01',adv:'A',journee:1},{date:'2026-12-01',adv:'B',journee:1},{date:'2026-12-02',adv:'GCS',journee:2},{date:'2026-12-02',adv:'GSC',journee:2}];
 assert.equal(cx.matchsUniques(list).length,3);
});
test('NPJ requires explicit marker; zeros without a marker remain unconfirmed; direct points count',()=>{
 assert.equal(cx.matchParticipationLabel({statut:'NJ'}),'NPJ');assert.equal(cx.matchParticipationLabel({ligneExistante:true,ptsDirect:0}),'Non renseigné');assert.equal(cx.matchParticipationLabel({ptsDirect:8}),'MJ');assert.equal(cx.pts({ptsDirect:8}),8);
 assert.throws(()=>cx.validateMatchStats({stats:{a:{...line,statut:'NJ'}}}),/NPJ/);
});
test('inconsistent shots rejected before queue preparation or network calls',()=>{
 assert.throws(()=>cx.validateMatchStats({stats:{a:{tirs3r:4,tirs3t:2}}}),/Tirs incohérents/);
 assert.equal(cx.validateMatchStats({stats:{a:line,b:{ptsDirect:12}}}),true);
 const code=part('async function syncEnregistrerMatch','async function syncArchiverMatch');
 assert.ok(code.indexOf('validateMatchStats(m)')<code.indexOf('queuePrepare('));
 assert.match(code,/s\.statut==='NJ'\?'not_played'/);
});
test('PDF includes licence and distinguishes missing information, no undefined points for post group',()=>{
 const pdf=part('function rapUnMatch','/*');
 assert.match(html,/\['Joueuse', 'N°', 'Licence', 'Min', '2 pts'/);
 assert.match(html,/matchParticipationLabel\(m\.stats\?\.\[j\.id\]\)/);
 assert.doesNotMatch(html,/agg\[j\.id\]\.points/);
});
test('server confirmation includes every box score field and distinguishes null from zero',()=>{
 const row={match_id:'m',club_id:'c',player_id:'p',points:6,minutes_played:12,two_point_made:null,three_point_made:2};
 assert.equal(cx.matchStatsConfirmed([row],[{...row,id:'server'}]),true);
 assert.equal(cx.matchStatsConfirmed([row],[{...row,minutes_played:10}]),false);
 assert.equal(cx.matchStatsConfirmed([row],[{...row,two_point_made:0}]),false);
 assert.equal(cx.matchStatsConfirmed([row],[]),false);
});
test('explicit MJ at zero is a played game, explicit NPJ and legacy zeros are not',()=>{
 assert.equal(cx.performanceRenseignee({statut:'J',ptsDirect:0}),true);
 assert.equal(cx.matchParticipationLabel({statut:'J',ptsDirect:0}),'MJ');
 assert.equal(cx.performanceRenseignee({statut:'NJ',ptsDirect:0}),false);
 assert.equal(cx.performanceRenseignee({ligneExistante:true,ptsDirect:0}),false);
 vm.runInContext(part('function decisionPositiveStat','function decisionRecentMatches'),cx);
 assert.equal(cx.decisionPositiveStat({participation_status:'played',points:0}),true);
 assert.equal(cx.decisionPositiveStat({participation_status:'not_played',points:0}),false);
 assert.equal(cx.decisionPositiveStat({participation_status:null,points:0}),false);
 assert.equal(cx.decisionPositiveStat({participation_status:null,points:8}),true);
});
test('actual match writer sends explicit MJ / NPJ even with zero, excludes untouched blank row',async()=>{
 const sent=[],scope={uid:'u',club:'c',team:'t'};
 const sandbox=vm.createContext({db:{joueurs:[],matchs:[]},num:v=>Number.isFinite(parseFloat(v))?parseFloat(v):0,canonicalMatchName:x=>x,syncWriteScope:()=>scope,queuePrepare:()=>({hold:false,item:{}}),queueComplete(){},syncEnCours:false,majEtatSync(){},syncReadCurrent:()=>true,authHeaders:()=>({}),matchScorePatch:()=>undefined,
 syncScopedTable:async(c,path,opts)=>{if(path.startsWith('matches?'))return [{id:'m',is_archived:false}];if(path.startsWith('match_player_stats?')){const rows=JSON.parse(opts.body);sent.push(...rows);return rows;}throw Error(path);}
 });
 vm.runInContext(part('function pts(s)','function equipeNormalisee')+part('function matchHasStatValues','function derniersMatchsPerformance')+part('async function syncEnregistrerMatch','async function syncArchiverMatch'),sandbox);
 const r=await sandbox.syncEnregistrerMatch({id:'m',supabaseId:'m',adv:'A',date:'2026-12-01',nous:0,eux:0,stats:{p:{statut:'NJ'},q:{statut:'J'},r:{}}},true);
 assert.equal(r.ok,true);assert.deepEqual(sent.map(x=>[x.player_id,x.participation_status,x.points]),[['p','not_played',0],['q','played',0]]);
 assert.match(html,/statut:s.participation_status==='not_played'\?'NJ':s.participation_status==='played'\?'J'/);
});
