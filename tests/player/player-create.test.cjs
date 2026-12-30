const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const helper=part('function joueurScope(){','function majEtatSync('),sync=part('async function syncEnregistrerJoueuse(', '/* =========================================================');
const c={uid:'11111111-1111-4111-8111-111111111111',club:'22222222-2222-4222-8222-222222222222',team:'33333333-3333-4333-8333-333333333333'},id='44444444-4444-4444-8444-444444444444';
const mock=(opts={})=>{
  let scope={...c},attempt=0,saves=0;const calls=[];
  const j={id:'old-local-123',nom:'Test fictif',num:0,license_number:'000123-A',poste:'Pivot',email:'',actif:true};
  const ctx=vm.createContext({db:{joueurs:[],presences:[],matchs:[],stats:{}},fileAttente:opts.queue||[],licenceScope:()=>scope,estResponsableEquipe:()=>false,localStorage:{getItem:()=>c.uid},sauverFile(){},save(){saves++},majEtatSync(){},licenceTexte:x=>x||null,ldUuid:x=>typeof x==='string'&&x.length===36,sbTable:async(path,options)=>{
    calls.push({path,options});attempt++;
    if(opts.fail)throw Error('réseau interrompu');
    if(opts.switch)scope={...c,team:'other-team'};
    return {id,license_number:'000123-A',created:true};
  }});
  vm.runInContext(helper+sync,ctx);
  return {ctx,j,calls,run:()=>ctx.syncEnregistrerJoueuse({...j},true),saves:()=>saves};
};
test('atomic RPC confirms new player with exact license and zero jersey; one roster entry',async()=>{
  const m=mock();let r=await m.run();assert.equal(r.ok,true);
  assert.equal(m.calls[0].path,'rpc/coachpro_create_team_player');
  assert.equal(JSON.parse(m.calls[0].options.body).p_client_key,m.j.id);
  assert.equal(JSON.parse(m.calls[0].options.body).p_license,'000123-A');
  assert.equal(JSON.parse(m.calls[0].options.body).p_number,0);
  assert.equal(m.ctx.db.joueurs.length,1);assert.equal(m.ctx.db.joueurs[0].id,id);
  assert.equal(m.ctx.fileAttente.length,0);assert.equal(m.saves(),1);
  await m.run();assert.equal(m.ctx.db.joueurs.length,1);
});
test('network error keeps one scoped draft and no fake player; retry cannot duplicate queue',async()=>{
  const m=mock({fail:true});assert.ok((await m.run()).erreur);await m.run();
  assert.equal(m.ctx.fileAttente.length,1);assert.equal(m.ctx.db.joueurs.length,0);
  assert.equal(m.ctx.fileAttente[0].scope.club,c.club);assert.equal(m.ctx.fileAttente[0].joueuse.license_number,'000123-A');
});
test('legacy pending draft retained and rebound only in explicitly selected account scope; response after scope switch does not update roster',async()=>{
  const m=mock({queue:[{type:'joueuse',joueuse:{id:'old-local-123',nom:'Test fictif',num:0}}],switch:true});
  assert.equal(m.ctx.joueursEnAttenteScope(c).length,1);
  await m.run();assert.equal(m.ctx.db.joueurs.length,0);assert.equal(m.ctx.fileAttente.length,1);assert.equal(m.ctx.fileAttente[0].scope.team,c.team);
});
test('actual page has pending retry and requires manual confirmation for legacy scope; SQL remains security invoker',()=>{
  assert.match(html,/data-retry-players/);assert.match(html,/manuel&&legacy.length&&joueurLegacyAutorise\(c\)&&confirm/);
  const sql=fs.readFileSync('supabase/player-create-atomic.sql','utf8');assert.match(sql,/security invoker/);assert.doesNotMatch(sql,/security definer/);
  assert.match(sql,/can_manage_club_records\(p_club,p_team\)/);assert.match(sql,/insert into public\.team_members/);
});
