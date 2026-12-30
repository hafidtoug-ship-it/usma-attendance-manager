const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const code=part('function licenceTexte(', 'async function onEffectifEdit(');
const ids={uid:'11111111-1111-4111-8111-111111111111',club:'22222222-2222-4222-8222-222222222222',team:'33333333-3333-4333-8333-333333333333',id:'44444444-4444-4444-8444-444444444444'};
function model({mode='success',scope='coach',allowClear=true}={}){
  const j={id:ids.id,nom:'Joueuse fictive',supabase:true,license_number:'00012-AB',num:9,other:'untouched'};
  const input={value:'00045-Z',disabled:false};
  const calls=[],toasts=[];
  let saved=0,currentTeam=ids.team;
  const c=vm.createContext({db:{joueurs:[j]},estConnecte:()=>true,estJoueuse:()=>scope==='player',estKine:()=>false,profil:{role:'coach'},CLUB_ID:ids.club,get TEAM_ID(){return currentTeam},maSession:{user:{id:ids.uid}},ldUuid:v=>typeof v==='string'&&v.length===36,confirm:()=>allowClear,save:()=>saved++,toast:(...a)=>toasts.push(a),sbTable:async(path,options)=>{
    calls.push({path,options});
    if(!options){if(mode==='switch')currentTeam='99999999-9999-4999-8999-999999999999';return mode==='not-member'?[]:[{id:'membership'}];}
    if(mode==='network')throw Error('réseau');
    if(mode==='conflict')return [];
    return [{id:ids.id,license_number:JSON.parse(options.body).license_number}];
  }});
  vm.runInContext(code,c);
  return {j,input,calls,toasts,run:()=>c.modifierLicenceJoueur(j,input),saved:()=>saved,parse:v=>c.licenceTexte(v)};
}
test('license uses text, compares old value, patches only license, confirms server response',async()=>{
  const m=model();assert.equal(m.parse(' 00034-A '),'00034-A');assert.equal(m.parse(''),null);
  await m.run();assert.equal(m.j.license_number,'00045-Z');assert.equal(m.j.num,9);assert.equal(m.j.other,'untouched');assert.equal(m.saved(),1);
  assert.match(m.calls[0].path,/team_members\?team_id=eq\./);
  assert.match(m.calls[1].path,/club_id=eq\./);assert.match(m.calls[1].path,/license_number=eq\.00012-AB/);
  assert.deepEqual(JSON.parse(m.calls[1].options.body),{license_number:'00045-Z'});
});
test('license change refused on conflict, network failure, wrong team or player; no local loss',async()=>{
  for(const cfg of [{mode:'conflict'},{mode:'network'},{mode:'not-member'},{mode:'switch'},{scope:'player'}]){
    const m=model(cfg);await m.run();assert.equal(m.j.license_number,'00012-AB');assert.equal(m.saved(),0);
    if(cfg.mode!=='switch')assert.equal(m.input.value,'00012-AB');
  }
});
test('clearing license requires deliberate confirmation; missing source cannot overwrite',async()=>{
  const m=model({allowClear:false});m.input.value='';await m.run();assert.equal(m.calls.length,0);assert.equal(m.j.license_number,'00012-AB');
  const n=model();delete n.j.license_number;await n.run();assert.equal(n.calls.length,0);
});
test('effectif loads license from authoritative field, displays and searches it, preserves on generic edits and includes PDF',()=>{
  assert.match(html,/id="jLicence" type="text"/);assert.match(html,/data-f="license_number" type="text"/);
  assert.match(html,/auth_user_id,license_number&order=player_number/);
  assert.match(html,/license_number: j\.license_number \?\? null/);
  assert.match(html,/String\(j\.license_number \?\? ''\)\.toLowerCase\(\)\.includes\(f\)/);
  const sync=part('async function syncEnregistrerJoueuse(', 'async function syncEnregistrerMatch(');
  assert.ok(sync.indexOf('payload.license_number = licenceTexte')>sync.indexOf('} else {'));assert.equal((sync.match(/payload\.license_number\s*=/g)||[]).length,1);
  const pdf=part('function pdfFeuilleDeMatch()', '/* =========================================================');
  assert.equal((pdf.match(/N° de licence/g)||[]).length,2);
  assert.equal((pdf.match(/esc\(j\.license_number/g)||[]).length,2);
});
