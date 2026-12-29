const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),med=require('../../medical-pro.js');
const id=n=>'10000000-0000-4000-8000-'+String(n).padStart(12,'0');
const ctx={uid:id(1),club:id(2),team:id(3),mode:'coach'};
test('Original records expose a scoped open action and checkbox, new clinical case has no override',async()=>{
 const h={id:id(4),player_id:id(5),onset:'2026-11-01',expected_return:'2026-12-01',actual_return:null,certificate_status:'recu',origin:'legacy',status:'unavailable',legacy_readable:true,can_record_return:true,record_version:'2026-11-01T10:00:00Z'};
 const p={...h,id:id(6),origin:'professional',legacy_readable:false,can_record_return:false};
 const rows=[h,p];const el={innerHTML:'',handlers:{},replaceChildren(){this.innerHTML=''},addEventListener(n,f){this.handlers[n]=f},querySelectorAll(){return []},querySelector(){return null}};
 const calls=[];const ui=med.create({scope:()=>ctx,scopeLabel:()=> 'USMA',rpc:async(a,args)=>{calls.push([a,args]);if(a==='overview')return {mode:'coach',players:[{id:id(5),full_name:'Joueuse test',status:'unavailable'}],staff:[],reports:[],history:rows};if(a==='legacy_detail')return {...h,injury:'Motif original <safe>',notes:'Note originale',injury_date:h.onset,decisions:[]};throw Error('Unexpected '+a);}},el);
 await ui.open();assert(el.innerHTML.includes('Ouvrir le dossier'));assert(el.innerHTML.includes('Cocher pour enregistrer le retour'));assert(el.innerHTML.includes('Statut géré par le kiné'));assert(el.innerHTML.includes('Nouveau suivi sportif'));
 el.handlers.click({target:{closest:()=>({dataset:{mpAction:'legacy_detail',mpId:h.id}})}});await new Promise(r=>setImmediate(r));assert(el.innerHTML.includes('Motif original &lt;safe&gt;'));assert(el.innerHTML.includes('Note originale'));assert(calls.some(c=>c[0]==='legacy_detail'));
 ui.clear();
});
test('Backend guards legacy return and preserves private clinical path and audit history',()=>{const s=fs.readFileSync('supabase/medical-legacy-return.sql','utf8'),h=fs.readFileSync('index.html','utf8');assert(s.includes('if linked_case then raise exception'));assert(s.includes("if not (a?'record_version')"));assert(s.includes('legacy_returns(legacy_id,club_id,team_id,actor_id,previous_return,new_return,reference)'));assert(s.includes("coalesce((a->>'acknowledged')::boolean,false) is false"));assert(s.includes('coachpro_medical_private.sport_status(cl,tm,u,legacy.player_id)'));assert(s.includes("if not coach then raise exception"));assert(h.includes('medicalApplySportsRows(rows)'));});
test('Checkbox requests confirmation and refreshes the authoritative sports status after successful recording',async()=>{
 const h={id:id(4),player_id:id(5),onset:'2026-11-01',actual_return:null,certificate_status:'recu',origin:'legacy',status:'unavailable',legacy_readable:true,can_record_return:true,record_version:'2026-11-01T10:00:00Z'};
 const el={innerHTML:'',handlers:{},replaceChildren(){this.innerHTML=''},addEventListener(n,f){this.handlers[n]=f},querySelectorAll(){return []},querySelector(){return null}};
 let updates=0,confirmed=false,latest;
 const ui=med.create({scope:()=>ctx,scopeLabel:()=> 'USMA',onSportsStatus:r=>{latest=r},rpc:async(a,args)=>{if(a==='overview')return {mode:'coach',players:[{id:id(5),full_name:'Joueuse test',status:h.actual_return?'no_open_case':'unavailable',open_count:h.actual_return?0:1}],staff:[],reports:[],history:[{...h}]};if(a==='legacy_return'){updates++;assert.equal(args.record_version,h.record_version);assert(args.acknowledged);h.actual_return=args.return_date;h.status='closed_legacy';return {id:h.id,ok:true,actual_return:h.actual_return,player:[{open_count:0}]};}throw Error('Unexpected '+a);}},el);
 await ui.open();
 const old=global.confirm;global.confirm=()=>confirmed;
 try{const box={checked:true,dataset:{mpLegacyReturn:h.id},matches:s=>s==='[data-mp-legacy-return]',closest:()=>null};
 el.handlers.change({target:box});assert(!box.checked);assert.equal(updates,0);
 confirmed=true;box.checked=true;el.handlers.change({target:box});await new Promise(r=>setImmediate(r));
 assert.equal(updates,1);assert(h.actual_return);assert.equal(latest[0].status,'no_open_case');assert(el.innerHTML.includes('Retour enregistré'));
 }finally{global.confirm=old;ui.clear();}
});
