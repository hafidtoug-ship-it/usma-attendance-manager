const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const scope={uid:'owner-a',club:'club-a',team:'team-a'};
const setup=(opts={})=>{
 const calls=[],notices=[],store=new Map(),rows=opts.rows||[{id:'row-1',owner_id:scope.uid,updated_at:'2026-12-30T01:00:00+00:00',workspace_data:{calendrier:[{id:'j1',adv:'GCS'}]}}];
 const db={calendrier:[{id:'j1',adv:'GSC'}],classement:[],championnat:[],planning:[],matchs:[]};
 let current=true;
 const ctx=vm.createContext({WS_CLE:'calendrier',db,num:x=>Number(x)||0,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},document:{getElementById:()=>({set textContent(v){notices.push(v)}})},toast:m=>notices.push(m),estJoueuse:()=>!!opts.player,estKine:()=>false,syncWriteScope:()=>scope,syncReadScope:()=>scope,syncReadCurrent:()=>current,calDuSaison:()=>db.calendrier,matchesChampionnat:()=>db.championnat,matchsUniques:()=>db.matchs,matchesChampionnatComplet:()=>[],calcClassementAuto:()=>[],adversaireNormalise:x=>String(x).toUpperCase().replace(/^GCS$/,'GSC'),save:()=>{},renderCalendrier:()=>{},renderMoi:async()=>{},renderChampionnat:()=>{},clearTimeout(){},setTimeout(){},syncScopedTable:async(c,path,options)=>{calls.push({path,options});if(opts.switch)current=false;if(options?.method==='PATCH')return opts.noConfirm?[]:[{id:'row-1',updated_at:'2026-12-30T02:00:00+00:00'}];if(options?.method==='POST')return [{id:'new',updated_at:'2026-12-30T02:00:00+00:00'}];return rows;}});
 vm.runInContext(part('function canonicalMatchName(', 'async function sbAuth(')+part('function matchScorePatch(', 'async function syncEnregistrerMatch(')+part('let calSyncTimer = null,calEditRevision=0;', '/* --- boutons ajoutés au panneau du calendrier'),ctx);
 return {ctx,db,calls,notices,store,base:v=>store.set(ctx.calVersionKey(scope),v)};
};
test('former GCS alias resolves exactly to GSC; suffix and unrelated clubs retained',()=>{
 const f=setup();assert.equal(f.ctx.canonicalMatchName(' GCS '),'GSC');assert.equal(f.ctx.canonicalMatchName('GCS — Championnat'),'GSC — Championnat');assert.equal(f.ctx.canonicalMatchName('GCS Academy'),'GCS Academy');
});
test('score update retains multiple original quarters and refuses contradictory aggregate',()=>{
 const f=setup(),q=[{quarter:1,usma:20,opponent:15},{quarter:2,usma:25,opponent:12}];
 assert.equal(f.ctx.matchScorePatch(q,45,27),undefined);assert.equal(f.ctx.matchScorePatch(JSON.stringify(q),45,27),undefined);
 assert.throws(()=>f.ctx.matchScorePatch(q,46,27),/quart-temps/);
 assert.deepEqual(JSON.parse(f.ctx.matchScorePatch([{quarter:1,usma:45,opponent:27}],46,27)),[{usma:46,opponent:27,quarter:1}]);
});
test('calendar selection is deterministic, preserves owner record and latest shared read for players',()=>{
 const f=setup();const rows=[{id:'a',owner_id:'owner-a',updated_at:'2026-12-28'},{id:'b',owner_id:'owner-b',updated_at:'2026-12-30'}];
 assert.equal(f.ctx.calSelectRow(rows,scope,false).id,'a');assert.equal(f.ctx.calSelectRow(rows,scope,true).id,'b');
});
test('optimistic write refuses missing or different version and preserves pending flag',async()=>{
 for(const base of [undefined,'2026-12-29T01:00:00+00:00']){
  const f=setup();if(base)f.base(base);
  assert.equal(await f.ctx.calSyncPousser(true),false);assert.equal(f.calls.length,1);assert.equal(f.store.get('coachpro_cal_pending'),'1');
 }
});
test('matching calendar version performs scoped conditional PATCH and clears pending only after confirmed update',async()=>{
 const f=setup();f.base('2026-12-30T01:00:00+00:00');
 assert.equal(await f.ctx.calSyncPousser(true),true);assert.equal(f.calls.length,2);
 assert.match(f.calls[1].path,/club_id=eq.club-a&team_id=eq.team-a&owner_id=eq.owner-a/);assert.match(f.calls[1].path,/updated_at=eq\./);
 assert.equal(f.store.has('coachpro_cal_pending'),false);
 const bad=setup({noConfirm:true});bad.base('2026-12-30T01:00:00+00:00');assert.equal(await bad.ctx.calSyncPousser(true),false);assert.equal(bad.store.get('coachpro_cal_pending'),'1');
});
test('player calendar read never writes; late/read conflict never replaces local cache',async()=>{
 const player=setup({player:true});assert.equal(await player.ctx.calSyncCharger(true),true);assert.equal(player.calls.length,1);assert.equal(player.db.calendrier[0].adv,'GSC');
 const stale=setup({switch:true});assert.equal(await stale.ctx.calSyncCharger(true),false);assert.equal(stale.db.calendrier[0].adv,'GSC');
 const f=setup();f.db.calendrier=[{id:'local',adv:'Different'}];f.store.set('coachpro_cal_pending','1');f.base('older');
 assert.equal(await f.ctx.calSyncCharger(true),false);assert.equal(f.db.calendrier[0].id,'local');assert.equal(f.calls.length,1);
});

test('an unfinished 0–0 marked played remains scheduled while confirmed results are ranked',()=>{
 const db={championnat:[{j:14,a:"USA'B",b:'RCB',sa:0,sb:0,statut:'Jouée'},{j:14,a:'SBB',b:'NBS',sa:0,sb:0,statut:'Jouée'}],calendrier:[{j:14,adv:'FSS',date:'2027-01-01',nous:67,eux:49}],classement:[]};
 const original=JSON.stringify(db);
 const c=vm.createContext({db,organisationCourante:{clubName:'USMA'},planProDateOk:d=>/^\d{4}-\d{2}-\d{2}$/.test(d),hash:s=>s.length});
 vm.runInContext(part('function equipeNormalisee','function nomEquipeCanonique')+part('function cpIdentity','function cpWorkspace'),c);
 const m=c.cpLegacy(),usma=c.cpLegacyRows(m).find(r=>r.equipe==='USMA');
 assert.equal(m.blocked,0);assert.equal(m.awaitingResults.length,2);
 assert.deepEqual([usma.j,usma.g,usma.pf,usma.pc,usma.pts],[1,1,67,49,2]);
 assert.equal(c.cpLegacyRows(m).find(r=>r.equipe==='RCB').j,0);
 assert.equal(JSON.stringify(db),original);

 const pending=db.championnat[0];
 db.championnat.push({...pending,sa:71,sb:66});
 const confirmed=c.cpLegacy();
 assert.equal(confirmed.blocked,0);assert.equal(confirmed.awaitingResults.length,1);
 assert.equal(c.cpLegacyRows(confirmed).find(r=>r.equipe==="USA'B").pts,2);

 db.championnat.push({...pending,sa:66,sb:71});
 const conflicting=c.cpLegacy();
 assert.equal(conflicting.blocked,1);
 assert.match(conflicting.checks.join('\n'),/Résultats contradictoires/);
 assert.equal(c.cpLegacyRows(conflicting).length,0);
});
