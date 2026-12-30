const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));const ids=Array.from({length:6},(_,i)=>'00000000-0000-0000-0000-'+String(i+1).padStart(12,'0'));
const c={uid:ids[0],club:ids[1],team:ids[2]},ctx=vm.createContext({URL,URLSearchParams,ldUuid:x=>/^[0-9a-f-]{36}$/i.test(x),planProDateOk:x=>/^\d{4}-\d{2}-\d{2}$/.test(x),planProLinkString:(v,max)=>{if(String(v??'').length>max)throw Error('long');return String(v??'')},adversaireNormalise:x=>String(x).toUpperCase().trim(),decisionMatchKey:(d,a)=>d+'|'+a.toUpperCase().trim()});
vm.runInContext(part('const VA_PREFIX=','function vaToday')+part('function vaText','function vaEmpty')+part('const SCOUT_PREFIX=','let scoutState')+part('function briefText','function briefDirection').split('\n').slice(0,2).join('\n')+part('function scoutNorm','function scoutNoteClean')+part('function ldNum','function ldResetPdf')+part('function ldCharge','function ldSummary')+part('function ecAggregate','function ecStats')+part('const CM_POST=','let cmState')+part('function cmTime','function cmFiltered'),ctx);
test('video link HTTPS only, no query/fragment bearer token, direct media recognized',()=>{
 assert.equal(ctx.vaUrl('https://example.org/film.mp4#t=15'),'https://example.org/film.mp4#t=15');assert(ctx.vaDirectUrl('https://example.org/film.mp4'));
 for(const u of ['http://example.org/a','javascript:alert(1)','https://user:pass@example.org/a','https://example.org/a?access_token=secret','https://example.org/a#access_token=secret','https://example.org/a#%69d_token=secret'])assert.throws(()=>ctx.vaUrl(u));
 assert.equal(ctx.vaTime('1:05'),65);assert.equal(ctx.vaTime('01:02:03'),3723);assert.throws(()=>ctx.vaTime('0:60'));
});
test('video clip references and local file metadata, no file bytes, invalid interval and foreign workspace rejected',()=>{
 const d={version:1,id:'video-test',title:'Analyse',date:'2026-12-30',opponent:'MCA',purpose:'',match:null,source:{kind:'local',name:'demo.mp4',size:500,modified:123},clips:[{id:'clip',start:10,end:25,title:'Lecture',category:'Défense',observation:'',action:'',refs:{}}]};assert.equal(ctx.vaClean(d).source.size,500);assert.throws(()=>ctx.vaClean({...d,clips:[{...d.clips[0],end:5}]}));assert.throws(()=>ctx.vaRow({id:ids[4],club_id:ids[5],team_id:c.team,owner_id:c.uid,workspace_key:'video-analysis-v1-video-test',workspace_data:d,updated_at:'2026-12-30T00:00:00Z'},c));
});
test('scouting score pairs and shot attempts valid, whitespace is not measured zero',()=>{
 const o={id:'obs',date:'2026-12-30',other:'MCA',source:'Observation staff',note:'',pointsFor:40,pointsAgainst:32,threeMade:4,threeAttempts:9};assert.equal(ctx.scoutObservationClean(o,'USMA').threeMade,4);assert.throws(()=>ctx.scoutObservationClean({...o,threeAttempts:2},'USMA'));assert.throws(()=>ctx.scoutObservationClean({...o,pointsAgainst:null},'USMA'));assert.throws(()=>ctx.scoutObservationClean(o,'MCA'));assert.equal(ctx.briefInt('   '),null);
});
test('load only calculated from confirmed duration and RPE; zero RPE valid, missing undefined remains unknown, ambiguous group excluded',()=>{
 const d={version:1,kind:'load',playerId:ids[3],sessionId:ids[4],date:'2026-12-30',time:'16:00',label:'Séance',confirmed:true,minutes:90,rpe:7,note:'',voided:false};const r=ctx.ldClean(d);assert.equal(ctx.ldCharge(r),630);assert.equal(ctx.ldCharge({...r,rpe:0}),0);assert.equal(ctx.ldCharge({...r,rpe:undefined}),null);assert.equal(ctx.ldCharge({...r,voided:true}),null);assert.throws(()=>ctx.ldClean({...d,confirmed:false}));assert.throws(()=>ctx.ldClean({...d,rpe:11}));const a=ctx.ldLoadGroups([r,{...r,sessionId:ids[5]}]);assert.equal(a.ambiguous.length,2);assert.equal(a.valid.length,0);
});
test('efficiency uses only known intervals and does not assume unrecorded possession count',()=>{
 const a=ctx.ecAggregate([{known:true,seconds:180,f:12,a:8,pf:8,pa:null},{known:false,seconds:120,f:null,a:null,pf:null,pa:null}]);assert.equal(a.time,180);assert.equal(a.total,300);assert.equal(a.delta,4);assert.equal(a.off,150);assert.equal(a.def,null);assert.equal(a.net,null);
});
test('communication validates recipient scope and explicit reply; teammate or staff messages invisible to player',()=>{
 const d={audience:'selection',kind:'convocation',title:'Match',body:'Rendez-vous',priority:'normal',event_date:'2027-01-02',event_time:'14:00',event_place:'Salle',selected_player_ids:[ids[3]]};assert.equal(ctx.cmClean(d).selected_player_ids.length,1);assert.throws(()=>ctx.cmClean({...d,audience:'staff'}));assert.throws(()=>ctx.cmClean({...d,selected_player_ids:[ids[3],ids[3]]}));
 const post={...ctx.cmPayload(c,ids[4],d),created_by:c.uid,created_at:'2026-12-30T00:00:00Z'},who={ctx:{...c,playerMode:true},player:ids[3]},target={club_id:c.club,team_id:c.team,post_id:post.id,player_id:ids[3],player_name:'Test',linked_at_send:true};
 const event={...target,id:ids[5],actor_id:c.uid,action:'read',created_at:'2026-12-30T01:00:00Z'};
 const model=ctx.cmModel(who,[post],[target],[event],[]);assert.equal(model.length,1);assert.equal(ctx.cmPlayerStatus(model[0],ids[3],c.uid).response,'');assert.equal(ctx.cmPending(model[0],who),true);assert.equal(ctx.cmStats(model[0]).waiting,1);assert.equal(ctx.cmModel({...who,player:ids[5]},[post],[target],[event],[]).length,0);assert.throws(()=>ctx.cmModel(who,[{...post,club_id:ids[5]}],[target],[],[]));
});
vm.runInContext(part("const PLAN_PRO_PREFIX=", "function planProLinkSummary")+part('function planProMatchesEntry','function planProMatchOptions')+part('const SF_TABLE=', 'function sfResetPdf'),ctx);
test('training library copies plans and exercises without mutating source, rejects invalid coordinates or duplicate links',()=>{
 const e={id:'ex',sourceId:'original',nom:'Tir',cat:'Technique',duree:20,desc:'Série'},s={id:'sys',sourceId:'source',nom:'Pick',mode:'2D',pieces:[{id:'p',piece:'1',x:30,y:45}],frames:[]};
 const copies=ctx.planProLinkCopies([e],[s]);copies.exercises[0].nom='Modifié';copies.systems[0].pieces[0].x=70;assert.equal(e.nom,'Tir');assert.equal(s.pieces[0].x,30);
 assert.throws(()=>ctx.planProLinkCopies([e,e],[s]));assert.throws(()=>ctx.planProLinkCopies([e],[{...s,pieces:[{...s.pieces[0],x:101}]}]));
 const p={id:'session',date:'2026-12-30',heure:'16:00',type:'Séance'},m={planningId:p.id,date:p.date,heure:p.heure,type:p.type,duration:90,intensity:6,status:'completed',actualDuration:80,actualIntensity:7};
 assert.equal(ctx.planProCharge(p,m),540);assert.equal(ctx.planProCharge(p,m,true),560);assert.equal(ctx.planProCharge(p,{...m,status:'cancelled'},true),null);
 assert.equal(ctx.planProAggregate([p],new Map([[ctx.planProKey(p),{workspace_data:m}]])).actualLoad,560);
});
test('staff requires completed meeting report and immutable consecutive revisions in the correct team',()=>{
 const data={kind:'meeting',title:'Réunion',assignee:'',domain:'technique',priority:'normal',due_date:'2026-12-30',status:'planned',details:'Préparation',outcome:'',parent_id:null};
 const row={...ctx.sfPayload(c,ids[3],1,data),id:ids[4],created_by:c.uid,created_at:'2026-12-30T00:00:00Z'};
 const row2={...row,id:ids[5],revision:2,status:'done',outcome:'Compte rendu'};
 assert.equal(ctx.sfLatest([row2,row],c).latest[0].outcome,'Compte rendu');assert.equal(row.status,'planned');
 assert.throws(()=>ctx.sfClean({...data,status:'done'}));assert.throws(()=>ctx.sfLatest([row2],c));assert.throws(()=>ctx.sfLatest([row,row],c));assert.throws(()=>ctx.sfLatest([row,{...row2,team_id:ids[5]}],c));
});
