const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const scope={uid:'u',club:'c',team:'t'},moi={id:'p'};
const ctx=vm.createContext({syncReadScope:()=>scope,syncReadCurrent:()=>true,sbAuth:async()=>[],syncReadAll:async()=>[],estJoueuse:()=>true,totalScoreMatch:m=>({joue:m.played===true})});
vm.runInContext(part('const scopedViewSequence=new Map();','/* --- petits composants')+part('function coachGoalPayload','async function chargerPublishedGoals'),ctx);
test('account/team switch and newer renders invalidate stale reads and actions',async()=>{
 let finish;ctx.sbAuth=()=>new Promise(r=>finish=r);const a=ctx.scopedViewStart('playerMoi'),pending=a.req('/rest/v1/test',{});const b=ctx.scopedViewStart('playerMoi');finish([1]);await assert.rejects(pending,/Compte ou équipe modifié/);assert.equal(a.current(),false);assert.equal(b.current(),true);ctx.syncReadCurrent=()=>false;assert.equal(b.current(),false);ctx.syncReadCurrent=()=>true;
});
test('snapshot keeps only attendance and stats for exact active team sessions and matches',async()=>{
 const paths=[];const v={c:scope,current:()=>true,read:async(path)=>{paths.push(path);if(path.startsWith('sessions?'))return [{id:'s'}];if(path.startsWith('attendance?'))return [{session_id:'s'},{session_id:'other'}];if(path.startsWith('match_player_stats?'))return [{match_id:'m'},{match_id:'other'}];return [{id:'m'}];}};
 const r=await ctx.playerSnapshot(v,moi);assert.equal(r.pres.length,1);assert.equal(r.stats.length,1);assert.ok(paths.every(p=>p.includes('club_id=eq.c')));assert.ok(paths[0].includes('team_id=eq.t'));assert.ok(paths[3].includes('is_archived=eq.false'));
});
test('past absence eligible, justified or present excluded, future unmarked eligible, pending or approved excluded',()=>{
 const day='2026-12-30',sessions=['abs','review','justified','present','unknown','future','pending','approved','rejected'].map(id=>({id,session_date:id==='future'?'2027-01-01':'2026-12-29'}));
 const pres=[{session_id:'abs',status:'absent_unjustified'},{session_id:'review',status:'absent_under_review'},{session_id:'justified',status:'absent_justified'},{session_id:'present',status:'present'},...['pending','approved','rejected'].map(session_id=>({session_id,status:'absent_unjustified'}))];
 const r=ctx.playerJustificationChoices(sessions,pres,[{session_id:'pending',status:'pending'},{session_id:'approved',status:'approved'},{session_id:'rejected',status:'rejected'}],day);assert.deepEqual(Array.from(r.map(x=>x.id)).sort(),['abs','future','rejected','review']);
});
test('player progression includes exact scope and prior player update, rejects unapproved and cross-club goal',()=>{
 const goal={id:'g',club_id:'c',team_id:'t',player_id:'p',status:'active',origin:'coach',proposal_status:'approved',current_value:5};
 const row=ctx.playerProgressPayload(scope,moi,goal,[{event_type:'coach_observation',current_value:50},{event_type:'updated',recorded_by:'coach',current_value:25},{event_type:'updated',recorded_by:'u',current_value:8}],12,' note ');
 assert.equal(row.club_id,'c');assert.equal(row.team_id,'t');assert.equal(row.player_id,'p');assert.equal(row.previous_value,8);assert.equal(row.recorded_by,'u');assert.equal(row.player_note,'note');assert.equal(row.coach_note,'');
 assert.throws(()=>ctx.playerProgressPayload(scope,moi,{...goal,club_id:'other'},[],1,''));assert.throws(()=>ctx.playerProgressPayload(scope,moi,{...goal,proposal_status:'pending'},[],1,''));assert.throws(()=>ctx.playerProgressPayload(scope,moi,goal,[],Infinity,''));
});
test('published agenda retains server sessions, shared planning and future fixtures, avoids duplicate session',()=>{
 const s=[{id:'s',session_date:'2027-01-02',session_type:'Entraînement',session_time:'15:00:00'}],p=[{date:'2027-01-02',heure:'15:00',type:'Entraînement'},{date:'2027-01-03',type:'Vidéo collective'}],m=[{match_date:'2027-01-04',match_name:'MCA'},{match_date:'2027-01-05',match_name:'Test',played:true}];const r=ctx.playerAgenda(s,m,p,'2027-01-01');assert.equal(r.length,3);assert.ok(r.some(x=>x.type==='Match · MCA'));assert.ok(r.some(x=>x.type==='Vidéo collective'));
});
test('coach publishes measurable goal without touching private history; direction and validation correct',()=>{
 const r=ctx.coachGoalPayload(scope,'p','Réduire les pertes','Tactique','5','2','par match','2027-01-01','2026-12-30');assert.equal(r.direction,'decrease');assert.equal(r.origin,'coach');assert.equal(r.proposal_status,'approved');assert.equal(r.created_by,'u');assert.throws(()=>ctx.coachGoalPayload(scope,'p','Objectif','Technique','','2','','','2026-12-30'));assert.throws(()=>ctx.coachGoalPayload(scope,'p','Objectif','Technique','2','2','','','2026-12-30'));
 assert.match(html,/id="btnObjPublish"/);assert.match(html,/Ajouter au suivi privé/);
});
test('coach decision requires pending state and own team, response confirmation; player revision uses constrained RPC',()=>{
 assert.match(part('async function chargerDemandesJustificatifsCoach','$(\'#presList\')'),/status=eq.pending/);
 assert.match(part('async function chargerPropositionsObjectifsCoach','async function chargerObservationsObjectifsCoach'),/proposal_status=in\.\(pending,revision_requested\)/);
 assert.match(html,/rpc\/coachpro_resubmit_goal/);assert.match(html,/return=representation/);
});
test('lost response reconciles same generated UUID without second insertion',async()=>{
 ctx.crypto={randomUUID:()=> 'unique'};ctx.authHeaders=()=>({});let saved=null,posts=0;
 const v={c:scope,current:()=>true,req:async(path,options)=>{if(options.method==='POST'){posts++;saved=JSON.parse(options.body)[0];throw Error('network lost after commit');}return saved?[saved]:[];}};
 const row=await ctx.scopedInsertOnce(v,'player_development_goals',{club_id:'c',team_id:'t',player_id:'p',title:'Fictif'});assert.equal(row[0].id,'unique');assert.equal(posts,1);
});
test('player agenda and justification omit staff-only meeting even from shared calendar',()=>{
 const session={id:'staff',session_date:'2027-01-01',session_type:'Réunion staff',session_time:'16:00'};
 const r=ctx.playerAgenda([session],[],[{date:'2027-01-01',heure:'16:00',type:'Réunion staff'}],'2026-12-30');assert.equal(r.length,0);
 assert.equal(ctx.playerJustificationChoices([session],[],[],'2026-12-30').length,0);
});
