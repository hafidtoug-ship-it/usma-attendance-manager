const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),med=require('../../medical-pro.js');
const id=n=>'10000000-0000-4000-8000-'+String(n).padStart(12,'0');
const ctx={uid:id(1),club:id(2),team:id(3),mode:'coach'};
const hist=[{id:id(10),player_id:id(4),onset:'2026-11-01',expected_return:'2026-11-15',actual_return:'2026-11-15',certificate_status:'recu',origin:'legacy',status:'closed_legacy'},{id:id(11),player_id:id(5),onset:'2026-12-20',expected_return:null,actual_return:null,certificate_status:'non_fourni',origin:'legacy',status:'unavailable'}];
test('Coach history only permits the sports projection',()=>{const d={mode:'coach',players:[],history:hist};assert.equal(med.validateOverview(d,'coach'),d);assert.throws(()=>med.validateOverview({...d,history:[{...hist[0],notes:'SECRET'}]},'coach'));assert.throws(()=>med.validateOverview({...d,history:[{...hist[0],injury:'SECRET'}]},'coach'));});
test('Historic closed and open records appear by default, filter by state and player',async()=>{
 const rows={innerHTML:''};const el={innerHTML:'',handlers:{},replaceChildren(){this.innerHTML=''},addEventListener(e,f){this.handlers[e]=f},querySelectorAll(){return []},querySelector(s){if(s==='[data-mp-history-rows]')return rows;return null}};
 const d={mode:'coach',players:[{id:id(4),full_name:'Première joueuse',status:'no_open_case'},{id:id(5),full_name:'Deuxième joueuse',status:'unavailable'}],staff:[],reports:[],history:hist};
 const ui=med.create({scope:()=>ctx,scopeLabel:()=> 'USMA',rpc:async()=>d},el);await ui.open();
 assert(el.innerHTML.includes('2 dossier(s) · 1 ouvert(s) · 1 clôturé(s)'));assert(el.innerHTML.includes('Retour enregistré (ancien suivi)'));assert(el.innerHTML.includes('15/11/2026'));assert(el.innerHTML.includes('20/12/2026'));
 // Simulate browser matching precisely for player selection and a filter change.
 el.handlers.change({target:{value:'closed',matches:s=>s==='[data-mp-history-player],[data-mp-history-filter]'||s==='[data-mp-history-filter]'}});
 assert(rows.innerHTML.includes('Première joueuse'));assert(!rows.innerHTML.includes('Deuxième joueuse'));
 el.handlers.change({target:{value:'all',matches:s=>s==='[data-mp-history-player],[data-mp-history-filter]'||s==='[data-mp-history-filter]'}});
 el.handlers.change({target:{value:id(5),matches:s=>s==='[data-mp-history-player],[data-mp-history-filter]'||s==='[data-mp-history-player]'}});
 assert(rows.innerHTML.includes('Deuxième joueuse'));assert(!rows.innerHTML.includes('Première joueuse'));
 ui.clear();
});
test('Migration only replaces scoped RPC, never rewrites old rows, and versioned assets refreshed',()=>{const s=fs.readFileSync('supabase/medical-history.sql','utf8'),h=fs.readFileSync('index.html','utf8');assert(s.includes("'history',coalesce(("));assert(s.includes('left join coachpro_medical_private.cases x on x.legacy_id=m.id'));assert(s.includes('and (x.id is null or (x.club_id=cl and x.team_id=tm))'));assert(/\/medical-pro\.js\?v=[2-9]\d*/.test(h));assert(/\/medical-pro\.css\?v=[2-9]\d*/.test(h));});
