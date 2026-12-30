const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const base=html.slice(html.indexOf('let lectureClubId=0;'),html.indexOf('async function syncChargerTout()'));
function fixture(n=1183){
  const calls=[],rows=Array.from({length:n},(_,i)=>({id:i}));
  let live=true;
  const c=vm.createContext({sbTable:async path=>{
    calls.push(path);
    const q=new URLSearchParams(path.split('?')[1]);
    return rows.slice(Number(q.get('offset')),Number(q.get('offset'))+Number(q.get('limit')));
  }});
  vm.runInContext(base,c);
  return {c,calls,run:()=>c.syncReadAll('attendance?club_id=eq.test','session_id,player_id',()=>live),stop(){live=false;}};
}
test('all 1183 attendance records read in deterministic 500-row pages',async()=>{
  const f=fixture(),rows=await f.run();assert.equal(rows.length,1183);assert.equal(new Set(rows.map(r=>r.id)).size,1183);
  assert.deepEqual(f.calls.map(p=>new URLSearchParams(p.split('?')[1]).get('offset')),['0','500','1000']);
  assert.ok(f.calls.every(p=>p.includes('order=session_id%2Cplayer_id')&&p.includes('club_id=eq.test')));
});
test('exact page boundary requests empty page; failure and identity change abort',async()=>{
  const f=fixture(1000);assert.equal((await f.run()).length,1000);assert.equal(f.calls.length,3);
  const bad=fixture();bad.c.sbTable=async()=>{throw Error('connection lost')};await assert.rejects(bad.run(),/connection lost/);
  const stale=fixture();stale.c.sbTable=async()=>{stale.stop();return [{id:1}]};await assert.rejects(stale.run(),/Contexte/);
});
test('snapshot scope includes user, club, team, identity revision and state object',()=>{
  const f=fixture(),c=f.c;Object.assign(c,{estConnecte:()=>true,ldUuid:()=>true,CLUB_ID:'club',TEAM_ID:'team',maSession:{user:{id:'user'}},profil:{role:'coach'},db:{},revisionIdentiteClub:1});
  const scope=c.syncReadScope();assert.equal(c.syncReadCurrent(scope),true);
  c.TEAM_ID='other';assert.equal(c.syncReadCurrent(scope),false);c.TEAM_ID='team';c.revisionIdentiteClub++;assert.equal(c.syncReadCurrent(scope),false);
});
test('actual loader pages all major tables, validates scope after await and never treats a workspace error as empty data',()=>{
  const src=html.slice(html.indexOf('async function syncChargerTout()'),html.indexOf('ÉCRITURE : feuille de présence'));
  for(const table of ['players','sessions','attendance','matches','match_player_stats','medical_records','coachpro_workspace','team_members'])assert.ok(src.includes("read('"+table+"?"));
  assert.match(src,/if\(!current\(\)\) return false;\s+const membresJoueurs/);
  assert.doesNotMatch(src,/\.catch\(\(\) => \[\]\)/);
});
