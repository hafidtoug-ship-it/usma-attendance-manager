/* Coach TOUG Pro — private, team-scoped archive center. */
(function(root){
'use strict';
const modules={plays:'Systèmes tactiques',exos:'Exercices',seances:'Séances enregistrées',notes:'Notes & scouting'};
const labels={team:'Équipe',players:'Effectif',sessions:'Séances / calendrier',attendance:'Présences individuelles',matches:'Matchs',match_player_stats:'Statistiques',medical_records:'Suivi médical',coach_training_details:'Détails des entraînements',training_plans:'Plans de travail',match_rotations:'Rotations',player_development_goals:'Objectifs individuels',player_development_goal_updates:'Progression des objectifs',player_goal_responses:'Réponses aux objectifs',coach_player_period_evaluations:'Évaluations',player_position_evaluations:'Évaluations par poste',player_monthly_primes:'Primes et sanctions',absence_justifications:'Justifications',coachpro_staff_revisions:'Staff',coachpro_comm_posts:'Communication',coachpro_comm_events:'Suivi communication',coachpro_comm_targets:'Destinataires',coachpro_comm_archives:'Archives communication',coachpro_tactical_shares:'Systèmes partagés',player_media_assets:'Références photos individuelles',team_media_assets:'Référence photo équipe',workspace:'Espaces de travail (calendrier, tactique, notes…)'}; 
const uuid=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function canonical(x){if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';if(plain(x))return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';return JSON.stringify(x);}
const equal=(a,b)=>canonical(a)===canonical(b),clone=x=>JSON.parse(JSON.stringify(x));
const sameScope=(a,b)=>!!a&&!!b&&a.uid===b.uid&&a.club===b.club&&a.team===b.team;
const rowScope=(row,c)=>plain(row)&&row.owner_id===c.uid&&row.club_id===c.club&&row.team_id===c.team&&uuid(row.id);
const payloadScope=(p,c)=>plain(p)&&p.version===1&&p.owner_id===c.uid&&p.club_id===c.club&&p.team_id===c.team&&plain(p.sources);
function countPayload(p){const out={};if(!plain(p?.sources))throw Error('Contenu d’archive invalide.');for(const [k,v] of Object.entries(p.sources)){if(!Object.hasOwn(labels,k)||!Array.isArray(v))throw Error('Source d’archive inattendue.');out[k]=v.length;}return out;}
function mergeRecovered(local,preview,result,keys){const out={};for(const k of keys){if(!Object.hasOwn(modules,k)||!Array.isArray(local[k])||!Array.isArray(preview.current[k])||!Array.isArray(result.merged[k]))throw Error('Récupération invalide.');const oldIds=new Set(preview.current[k].map(x=>x.id)),seen=new Set(local[k].map(x=>x.id));out[k]=clone(local[k]);for(const x of result.merged[k])if(x&&typeof x.id==='string'&&!oldIds.has(x.id)&&!seen.has(x.id)){seen.add(x.id);out[k].push(clone(x));}}return out;}
function localMatches(local,preview,keys){return keys.every(k=>Array.isArray(local[k])&&Array.isArray(preview?.current?.[k])&&equal(local[k],preview.current[k]));}
const encoder=new TextEncoder(),decoder=new TextDecoder(),ITER=310000,MEDIA_LIMIT=16*1024*1024,BOX_LIMIT=45000000,PLAIN_LIMIT=32000000;
const mediaSpecs={player_media_assets:['photo_path','players'],team_media_assets:['group_photo_path','group'],absence_justifications:['attachment_path','absences']};
function mediaRefs(sources,c){
 const refs=new Map();
 for(const [table,[field,kind]] of Object.entries(mediaSpecs))for(const row of sources[table]||[]){
  const path=row[field];if(!path)continue;
  const parts=typeof path==='string'?path.split('/'):[];
  if(row.club_id!==c.club||row.team_id!==c.team||parts[0]!==c.team||parts[1]!==kind||parts.length!==(kind==='group'?3:4)||(kind!=='group'&&(!uuid(row.player_id)||parts[2]!==row.player_id))||parts.some(x=>!x||x==='.'||x==='..'||/[\\\u0000-\u001f?#]/.test(x))||path.length>512)throw Error('Référence média invalide ou hors équipe.');
  refs.set(path,{path,table});
 }
 return [...refs.values()];
}
const mediaMime=(type,path)=>/^(image\/(jpeg|png|webp|gif|heic|heif)|application\/octet-stream)$/.test(type)||(path.includes('/absences/')&&type==='application/pdf');
async function fileHash(bytes){return Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');}
async function collectMedia(row,c,read,valid=()=>true,progress=()=>{}){
 const refs=mediaRefs(row.payload.sources,c),files=[],missing=[];let total=0;
 for(const ref of refs){
  if(!valid())throw Error('Compte ou équipe modifié.');
  progress(files.length+missing.length,refs.length);
  try{
   const blob=await read(ref.path);if(!valid())throw Error('Compte ou équipe modifié.');
   if(!blob||!Number.isFinite(blob.size)||blob.size<1||total+blob.size>MEDIA_LIMIT||!mediaMime(String(blob.type||'application/octet-stream'),ref.path)){missing.push({...ref,reason:'Taille hors limite'});continue;}
   const bytes=new Uint8Array(await blob.arrayBuffer());if(bytes.length!==blob.size||!valid())throw Error('Fichier non confirmé.');
   const sha256=await fileHash(bytes);files.push({...ref,type:String(blob.type||'application/octet-stream'),size:bytes.length,sha256,data:b64(bytes)});total+=bytes.length;
  }catch(e){if(!valid())throw e;missing.push({...ref,reason:'Lecture non confirmée'});}
 }
 return {version:1,files,missing,total};
}
async function verifyMedia(row,c){
 const bundle=row.media;if(bundle===undefined)return null;
 if(!plain(bundle)||bundle.version!==1||!Array.isArray(bundle.files)||!Array.isArray(bundle.missing))throw Error('Manifeste média invalide.');
 const refs=new Map(mediaRefs(row.payload.sources,c).map(x=>[x.path,x.table])),seen=new Set();let total=0;
 for(const f of bundle.files){
  if(!plain(f)||seen.has(f.path)||refs.get(f.path)!==f.table||typeof f.type!=='string'||!mediaMime(f.type,f.path)||!Number.isInteger(f.size)||f.size<1||total+f.size>MEDIA_LIMIT)throw Error('Fichier hors périmètre ou limite.');
  const bytes=unb64(f.data);if(bytes.length!==f.size||await fileHash(bytes)!==f.sha256)throw Error('Empreinte média invalide.');
  seen.add(f.path);total+=f.size;
 }
 for(const f of bundle.missing){if(!plain(f)||seen.has(f.path)||refs.get(f.path)!==f.table)throw Error('Référence média inconnue.');seen.add(f.path);}
 if(seen.size!==refs.size||total!==bundle.total)throw Error('Manifeste média incomplet.');
 return {files:bundle.files.length,missing:bundle.missing.length,total};
}
async function restoreMedia(row,c,liveSources,read,write,valid=()=>true){
 await verifyMedia(row,c);const refs=new Set(mediaRefs(liveSources,c).map(x=>x.path)),result={restored:0,present:0,conflict:0,unreferenced:0,failed:0};
 for(const f of row.media?.files||[]){
  if(!valid())throw Error('Compte ou équipe modifié.');
  if(!refs.has(f.path)){result.unreferenced++;continue;}
  let existing;
  try{existing=await read(f.path);}catch{result.failed++;continue;}
  if(!valid())throw Error('Compte ou équipe modifié.');
  if(existing){try{if(existing.size===f.size&&await fileHash(new Uint8Array(await existing.arrayBuffer()))===f.sha256)result.present++;else result.conflict++;}catch{result.failed++;}continue;}
  try{
   const bytes=unb64(f.data);if(!valid())throw Error('Compte modifié.');
   await write(f.path,new Blob([bytes],{type:f.type}));if(!valid())throw Error('Compte modifié.');
   const verified=await read(f.path);if(!verified||verified.size!==f.size||await fileHash(new Uint8Array(await verified.arrayBuffer()))!==f.sha256)throw Error('Récupération non vérifiée.');
   result.restored++;
  }catch{if(!valid())throw Error('Compte ou équipe modifié.');result.failed++;}
 }
 return result;
}
function b64(bytes){let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s);}
function unb64(s){if(typeof s!=='string'||s.length>BOX_LIMIT)throw Error('Fichier trop volumineux.');const b=atob(s),bytes=new Uint8Array(b.length);for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i);return bytes;}
async function derive(password,salt){const m=await root.crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);return root.crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:ITER},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function encryptArchive(row,password){if(typeof password!=='string'||password.length<10)throw Error('Mot de passe : 10 caractères minimum.');if(!root.crypto?.subtle)throw Error('Chiffrement indisponible dans ce navigateur.');const salt=root.crypto.getRandomValues(new Uint8Array(16)),iv=root.crypto.getRandomValues(new Uint8Array(12)),key=await derive(password,salt);const text=JSON.stringify(row);if(encoder.encode(text).length>(row.media?PLAIN_LIMIT:15000000))throw Error('Archive trop volumineuse.');const cipher=new Uint8Array(await root.crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(text)));return {format:'coachpro-backup-encrypted-v1',iterations:ITER,salt:b64(salt),iv:b64(iv),data:b64(cipher)};}
async function decryptArchive(box,password){if(!plain(box)||box.format!=='coachpro-backup-encrypted-v1'||box.iterations!==ITER)throw Error('Ce fichier n’est pas une archive chiffrée CoachPro.');if(typeof password!=='string'||password.length<10)throw Error('Saisis le mot de passe de l’archive.');try{const salt=unb64(box.salt),iv=unb64(box.iv);if(salt.length!==16||iv.length!==12)throw Error('invalid');const key=await derive(password,salt),buf=await root.crypto.subtle.decrypt({name:'AES-GCM',iv},key,unb64(box.data));return JSON.parse(decoder.decode(buf));}catch(e){throw Error('Mot de passe incorrect ou archive endommagée.');}}
function create(adapter){
 const el=id=>document.getElementById(id);let state={ctx:null,rows:[],selected:null,preview:null,keys:[],busy:false,restoring:false,auto:null,sportPreview:null,verifiedFile:null,gen:0};
 const metadata='id,club_id,team_id,owner_id,created_at,label,kind,counts,size_bytes,fingerprint';
 const active=()=>el('view-donnees')?.classList.contains('active');
 const valid=(c,g)=>sameScope(c,adapter.scope())&&g===state.gen&&sameScope(c,state.ctx);
 const status=(s,bad=false)=>{const n=el('bkStatus');n.textContent=s;n.className=bad?'bk-status bk-bad':'bk-status';};
 const item=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
 const currentRow=()=>state.rows.find(r=>r.id===state.selected);
 const selectedKeys=()=>Object.keys(modules).filter(k=>el('bk-module-'+k).checked);
 const controls=()=>{const c=adapter.scope(),can=!!c&&!state.busy;el('bkCreate').disabled=!can;el('bkReload').disabled=!can;el('bkSelect').disabled=!can;el('bkExport').disabled=!can||!currentRow();el('bkIncludeMedia').disabled=!can||!currentRow();el('bkRecoverMedia').disabled=!can||!state.verifiedFile?.media?.files?.length;el('bkPreview').disabled=!can||!currentRow()||!selectedKeys().length;el('bkSportPreview').disabled=!can||!currentRow();el('bkSportApply').disabled=!can||!state.sportPreview?.recoverable||!adapter.ready();el('bkApply').disabled=!can||!state.preview||!state.preview.added||!localMatches(adapter.local(),state.preview,state.keys);el('bkFile').disabled=!can;for(const k of Object.keys(modules))el('bk-module-'+k).disabled=!can;el('bkPassword').disabled=!can;el('bkPasswordConfirm').disabled=!can;el('bkAutoToggle').disabled=!can||!state.auto;};
 let download=null;
 function exportStatus(message='',bad=false){
  const n=el('bkExportStatus');n.textContent=message;n.className='bk-status bk-export-status'+(bad?' bk-bad':'');
 }
 function discardDownload(){
  if(download)URL.revokeObjectURL(download.url);
  download=null;
  el('bkDownload').removeAttribute('href');el('bkDownload').removeAttribute('download');
  el('bkSaveOptions').hidden=true;el('bkShare').hidden=true;
  el('bkSaveSummary').textContent='';el('bkSaveHelp').textContent='';exportStatus();
 }
 function passwordHint(required=false){
  const a=el('bkPassword'),b=el('bkPasswordConfirm'),hint=el('bkPasswordHint');
  const remaining=Math.max(0,10-a.value.length);
  const different=a.value!==b.value;
  const badA=remaining>0&&(required||a.value.length>0||b.value.length>0);
  const badB=!remaining&&different&&(required||b.value.length>0);
  a.setAttribute('aria-invalid',String(badA));b.setAttribute('aria-invalid',String(badB));
  hint.className=badA||badB?'hint bk-bad':'hint';
  hint.textContent=remaining?(a.value.length?'Ajoute encore '+remaining+' caractère'+(remaining>1?'s':'')+' au premier champ.':'Saisis au moins 10 caractères dans le premier champ.') :
   !b.value?'Confirme le mot de passe pour exporter.':different?'Les deux mots de passe sont différents. Corrige la confirmation.':'Les deux mots de passe correspondent.';
  return remaining?a:different?b:null;
 }
 function clearPasswords(){el('bkPassword').value='';el('bkPasswordConfirm').value='';passwordHint();el('bkPasswordHint').textContent='';}
 function reset(){discardDownload();el('bkExportScope').textContent='';clearPasswords();state={ctx:null,rows:[],selected:null,preview:null,keys:[],busy:false,restoring:false,auto:null,sportPreview:null,verifiedFile:null,gen:state.gen+1};el('bkSelect').replaceChildren(item('option','Aucune archive chargée'));el('bkArchiveInfo').replaceChildren();el('bkCounts').replaceChildren();el('bkPreviewResult').replaceChildren();el('bkSportResult').replaceChildren();el('bkFileResult').replaceChildren();el('bkPassword').value='';el('bkPasswordConfirm').value='';el('bkFile').value='';el('bkIncludeMedia').checked=false;el('bkLast').textContent='—';el('bkTotal').textContent='0';el('bkSize').textContent='—';el('bkScope').textContent='';renderAuto(null);status('');controls();}
 const fmtDate=x=>{const d=new Date(x);return Number.isNaN(+d)?'Date inconnue':new Intl.DateTimeFormat('fr-DZ',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Algiers'}).format(d);};
 const fmtSize=n=>n>=1e6?(n/1e6).toFixed(2)+' Mo':Math.round(n/1024)+' Ko';
 function renderCounts(container,counts){container.replaceChildren();for(const [k,n] of Object.entries(counts||{})){if(!Object.hasOwn(labels,k)||!Number.isInteger(n)||n<0)continue;const row=item('div',undefined,'bk-count');row.append(item('span',labels[k]),item('strong',String(n)));container.append(row);}}
 function renderSelected(){const r=currentRow();discardDownload();el('bkExportScope').textContent=r?'Archive sélectionnée · '+r.label+' · '+fmtDate(r.created_at):'Crée ou sélectionne une archive dans le centre de sauvegarde.';el('bkArchiveInfo').replaceChildren();el('bkCounts').replaceChildren();el('bkPreviewResult').replaceChildren();state.preview=null;state.sportPreview=null;el('bkSportResult').replaceChildren();state.keys=[];if(r){el('bkArchiveInfo').append(item('strong',r.label),item('span',fmtDate(r.created_at)+' · '+fmtSize(r.size_bytes)+' · '+(r.kind==='before_restore'?'Sécurité avant restauration':r.kind==='automatic'?'Sauvegarde automatique':'Sauvegarde manuelle')),item('span','SHA-256 : '+String(r.fingerprint).slice(0,16)+'…','hint'));renderCounts(el('bkCounts'),r.counts);}controls();}
 function renderList(){el('bkSelect').replaceChildren();if(!state.rows.length){el('bkSelect').append(item('option','Aucune sauvegarde — crée la première'));state.selected=null;}else{for(const r of state.rows){const option=item('option',fmtDate(r.created_at)+' · '+r.label);option.value=r.id;el('bkSelect').append(option);}if(!state.rows.some(r=>r.id===state.selected))state.selected=state.rows[0].id;el('bkSelect').value=state.selected;}el('bkLast').textContent=state.rows.length?fmtDate(state.rows[0].created_at):'Aucune';el('bkTotal').textContent=String(state.rows.length)+(state.rows.length===200?'+':'');el('bkSize').textContent=state.rows.length?fmtSize(state.rows[0].size_bytes):'—';renderSelected();}
 function scopeQuery(c){return 'club_id=eq.'+c.club+'&team_id=eq.'+c.team+'&owner_id=eq.'+c.uid;}
 async function load(c,g){const rows=await adapter.table('coachpro_backups?'+scopeQuery(c)+'&select='+metadata+'&order=created_at.desc,id.desc&limit=200');if(!valid(c,g))return;state.rows=(Array.isArray(rows)?rows:[]).filter(r=>rowScope(r,c));renderList();}
 async function run(work,localError=false){const c=adapter.scope();if(!c||state.busy)return;if(!sameScope(c,state.ctx)){reset();state.ctx=c;el('bkScope').textContent=adapter.scopeLabel();}const g=state.gen;state.busy=true;controls();try{await work(c,g);}catch(e){if(valid(c,g)){const msg=e?.message||'Opération impossible.';if(localError)exportStatus(msg,true);else status(msg,true);}}finally{if(valid(c,g)){state.busy=false;state.restoring=false;controls();}}}
 function renderAuto(a){
  state.auto=a;
  el('bkAutoState').textContent=a?(a.enabled?'Activée':'En pause'):'—';
  el('bkAutoToggle').textContent=a?.enabled?'Mettre en pause':'Activer';
  const info=(code,verified,when)=>!code?'Pas encore exécutée':code==='capacity'?'Plafond atteint':code==='error'?'Échec · à vérifier':verified===true?(a.enabled&&Date.now()-new Date(when).getTime()>36*3600000?'Dernier contrôle ancien · ':'Intégrité vérifiée · ')+fmtDate(when):'Intégrité non confirmée';
  el('bkAutoLast').textContent=a?info(a.last_status,a.integrity,a.last_run):'—';
  el('bkAutoMedical').textContent=a?info(a.clinical_status,a.clinical_integrity,a.clinical_run):'—';
  el('bkAutoCapacity').textContent=a?a.count+' / '+a.max_count+' archives automatiques · '+fmtSize(a.bytes)+' / '+fmtSize(a.max_bytes)+' (limite par compte et équipe)':'—';
  el('bkAutoStatus').textContent='';
  controls();
 }
 async function automation(c,g,action='status'){
  try{
   const a=await adapter.rpc('coachpro_backup_automation',{p_club:c.club,p_team:c.team,p_action:action});
   if(!valid(c,g))return;
   if(!plain(a)||typeof a.enabled!=='boolean'||!Number.isInteger(a.count)||!Number.isFinite(a.bytes))throw Error('État non confirmé');
   renderAuto(a);
   if(action!=='status')el('bkAutoStatus').textContent=a.enabled?'Programmation enregistrée. Première exécution à 02 h.':'Programmation interrompue. Archives existantes conservées.';
  }catch(e){if(valid(c,g)){renderAuto(null);el('bkAutoStatus').textContent='État de la programmation indisponible. Actualise pour réessayer.';}}
 }
 async function toggleAuto(){if(!state.auto)return;const enable=!state.auto.enabled;if(!enable&&!root.confirm('Suspendre les prochaines archives automatiques pour ce compte ? Les anciennes restent intactes.'))return;await run((c,g)=>automation(c,g,enable?'enable':'pause'));}
 async function open(){const c=adapter.scope();if(!c){reset();status('Connecte-toi à un compte coach autorisé.');return;}if(!sameScope(c,state.ctx)){reset();state.ctx=c;}el('bkScope').textContent=adapter.scopeLabel();await run(async(c,g)=>{status('Chargement des archives…');await load(c,g);if(valid(c,g))status('Archives du club et de l’équipe actifs.');if(valid(c,g))await automation(c,g);});}
 async function createBackup(){await run(async(c,g)=>{const label=el('bkLabel').value.trim()||'Sauvegarde du club';status('Création de l’archive serveur…');const r=await adapter.rpc('coachpro_create_backup',{p_club:c.club,p_team:c.team,p_label:label,p_kind:'manual'});if(!valid(c,g))return;if(!uuid(r?.id))throw Error('Sauvegarde non confirmée. Actualise l’historique.');state.selected=r.id;await load(c,g);if(valid(c,g)){el('bkLabel').value='';status('Archive créée et enregistrée dans Supabase.');}});}
 async function fetchArchive(c,id){const r=await adapter.table('coachpro_backups?'+scopeQuery(c)+'&id=eq.'+id+'&select='+metadata+',payload');const row=Array.isArray(r)&&r.length===1?r[0]:null;if(!rowScope(row,c)||!payloadScope(row.payload,c))throw Error('Archive inaccessible.');countPayload(row.payload);return row;}
 function readyToSave(){
  if(download&&valid(download.c,download.g)&&currentRow()?.id===download.id)return true;
  discardDownload();exportStatus('Le compte ou l’archive a changé. Prépare une nouvelle copie.',true);return false;
 }
 function prepareDownload(row,envelope,c,g){
  const suffix=row.media?(row.media.missing.length?'-medias-partiels':'-medias'):'';
  const name='CoachPro-archive-'+row.created_at.slice(0,10)+'-'+row.id.slice(0,8)+suffix+'.coachpro.json';
  const blob=new Blob([JSON.stringify(envelope)],{type:'application/json'});
  if(!blob.size||blob.size>BOX_LIMIT)throw Error('Taille du fichier non valide.');
  const url=URL.createObjectURL(blob);
  download={url,c,g,id:row.id,file:null};
  const a=el('bkDownload');a.href=url;a.download=name;
  if(root.navigator?.share&&root.navigator?.canShare&&root.File){
   try{
    const file=new File([blob],name,{type:blob.type});
    if(navigator.canShare({files:[file]}))download.file=file;
   }catch{}
  }
  el('bkShare').hidden=!download.file;el('bkSaveOptions').hidden=false;
  const info=row.media?row.media.files.length+' fichier(s) inclus · '+row.media.missing.length+' manquant(s)':'Sans photos ni justificatifs';
  el('bkSaveSummary').textContent=info+' · '+fmtSize(blob.size);
  el('bkSaveHelp').textContent=download.file?'Sur iPhone, utilise le menu de partage puis « Enregistrer dans Fichiers ».':'Si le fichier s’ouvre, utilise le menu du navigateur pour l’enregistrer dans Fichiers ou Téléchargements.';
  exportStatus(row.media?.missing.length?'Copie partielle. Des fichiers manquent. Réessaie avec une connexion stable ou conserve cette copie partielle.':'Archive prête. Appuie sur « Télécharger l’archive » pour la conserver.',!!row.media?.missing.length);
  el('bkSaveOptions').scrollIntoView?.({block:'nearest'});
 }
 async function shareFile(){
  if(!readyToSave()||!download.file)return;
  const d=download;
  try{await navigator.share({files:[d.file]});
   if(download===d)exportStatus('Vérifie la présence du fichier dans le dossier choisi.');
  }catch(e){if(download===d)exportStatus(e?.name==='AbortError'?'Enregistrement annulé. La copie reste disponible.':'Menu indisponible. Utilise « Télécharger l’archive ».',true);}
 }
 async function exportArchive(){
  if(state.busy)return;
  const invalid=passwordHint(true);if(invalid){invalid.focus();return;}
  await run(async(c,g)=>{
   const r=currentRow();if(!r)throw Error('Sélectionne une archive.');
   const password=el('bkPassword').value,include=el('bkIncludeMedia').checked;
   if(password.length<10||password!==el('bkPasswordConfirm').value)throw Error('Confirme le mot de passe de cette copie.');
   discardDownload();clearPasswords();
   exportStatus('Lecture de l’archive…');
   const row=await fetchArchive(c,r.id);if(!valid(c,g))return;
   if(include){
    row.media=await collectMedia(row,c,path=>adapter.readMedia(c,path),()=>valid(c,g),(n,total)=>exportStatus('Lecture des fichiers · '+(n+1)+' / '+total));
    if(!valid(c,g))return;await verifyMedia(row,c);
   }
   if(!valid(c,g))return;exportStatus('Chiffrement en cours…');
   const envelope=await encryptArchive(row,password);
   if(valid(c,g)&&currentRow()?.id===r.id)prepareDownload(row,envelope,c,g);
  },true);
 }
 async function inspectFile(e){const f=e.target.files?.[0];e.target.value='';if(!f)return;await run(async(c,g)=>{el('bkFileResult').replaceChildren();state.verifiedFile=null;if(f.size>BOX_LIMIT)throw Error('Fichier trop volumineux.');const password=el('bkPassword').value;if(password.length<10){passwordHint(true);throw Error('Avant de sélectionner le fichier, saisis le mot de passe de cette copie dans le premier champ.');}clearPasswords();exportStatus('Vérification du fichier…');const raw=await f.text();if(!valid(c,g))return;let box;try{box=JSON.parse(raw.replace(/^\uFEFF/,''));}catch{throw Error('Fichier JSON invalide.');}const row=await decryptArchive(box,password);if(!valid(c,g))return;if(!rowScope(row,c)||!payloadScope(row.payload,c))throw Error('Archive d’un autre compte, club ou équipe : refusée.');const ct=countPayload(row.payload),media=await verifyMedia(row,c);if(!valid(c,g))return;state.verifiedFile=media?row:null;el('bkFileResult').append(item('strong','Archive lisible · '+String(row.label||'Sauvegarde')),item('p','Date : '+fmtDate(row.created_at)+'. Fichier vérifié en lecture seule. Pour restaurer, utilise l’archive présente dans l’historique sécurisé.','hint'));const list=item('div',undefined,'bk-counts');renderCounts(list,ct);el('bkFileResult').append(list);if(media)el('bkFileResult').append(item('p',media.files+' fichier(s) contrôlé(s) SHA-256 · '+media.missing+' absent(s) de la copie. Seuls les fichiers encore référencés et manquants peuvent être récupérés.','hint'));exportStatus('Fichier déchiffré et contrôlé. Aucune donnée modifiée.');},true);}
 async function recoverMedia(){
  const row=state.verifiedFile;if(!row?.media?.files.length)return;
  if(!root.confirm('Récupérer uniquement les fichiers manquants encore référencés par cette équipe ? Aucun fichier existant ne sera remplacé.'))return;
  await run(async(c,g)=>{if(!rowScope(row,c)||!payloadScope(row.payload,c))throw Error('Périmètre modifié.');status('Contrôle des références et des fichiers…');
   const live={};for(const [table,[field,kind]] of Object.entries(mediaSpecs)){live[table]=await adapter.table(table+'?club_id=eq.'+c.club+'&team_id=eq.'+c.team+'&select=club_id,team_id,'+(kind==='group'?'':'player_id,')+field);if(!valid(c,g))return;if(!Array.isArray(live[table]))throw Error('Références non disponibles.');}
   const r=await restoreMedia(row,c,live,path=>adapter.readMedia(c,path), (path,blob)=>adapter.writeMedia(c,path,blob),()=>valid(c,g));if(!valid(c,g))return;
   status(r.restored+' récupéré(s) et vérifié(s) · '+r.present+' déjà identiques · '+r.conflict+' différents conservés · '+r.unreferenced+' sans référence actuelle · '+r.failed+' non confirmés.',r.failed>0||r.conflict>0);
  });
 }
 function renderPreview(r){const n=el('bkPreviewResult');n.replaceChildren();n.append(item('strong',r.added+' élément(s) récupérable(s) sans remplacement'));for(const k of state.keys){const t=r.summary[k];n.append(item('div',modules[k]+' : '+t.added+' à ajouter · '+t.skipped+' déjà présent(s) / ignoré(s)','bk-count'));}if(!localMatches(adapter.local(),r,state.keys))n.append(item('p','L’appareil et le serveur ne sont pas encore identiques. Attends la synchronisation, ou recharge les données du club après vérification, puis relance la simulation.','bk-bad'));if(!r.added)n.append(item('p','Aucune restauration nécessaire pour ces modules.','hint'));controls();}
 async function preview(){await run(async(c,g)=>{const r=currentRow(),keys=selectedKeys();if(!r||!keys.length)return;state.preview=null;state.keys=[];el('bkPreviewResult').replaceChildren();status('Simulation sans écriture…');const p=await adapter.rpc('coachpro_restore_missing',{p_club:c.club,p_team:c.team,p_backup:r.id,p_modules:keys,p_apply:false,p_expected:null});if(!valid(c,g))return;if(!Number.isInteger(p?.added)||!plain(p.current)||!plain(p.summary))throw Error('Simulation non confirmée.');state.preview=p;state.keys=keys;renderPreview(p);status('Simulation terminée. Rien n’a été modifié.');});}
 async function apply(){const r=currentRow(),p=state.preview,keys=[...state.keys];if(!r||!p||p.added<1||!localMatches(adapter.local(),p,keys)||!adapter.ready()){status('Attends la synchronisation, puis relance la simulation.',true);return;}if(!root.confirm('Ajouter '+p.added+' élément(s) manquants ? Une archive de sécurité sera créée. Les éléments présents resteront inchangés.'))return;await run(async(c,g)=>{if(!localMatches(adapter.local(),p,keys)||!adapter.ready())throw Error('Les données ont changé, relance la simulation.');state.restoring=true;status('Création de la sécurité et récupération…');const result=await adapter.rpc('coachpro_restore_missing',{p_club:c.club,p_team:c.team,p_backup:r.id,p_modules:keys,p_apply:true,p_expected:p.current});if(!valid(c,g))return;if(!result?.applied||!uuid(result.safety_id)||!plain(result.merged))throw Error('Récupération non confirmée. Actualise et simule à nouveau.');const merged=mergeRecovered(adapter.local(),p,result,keys);adapter.accept(merged,c);state.preview=null;state.keys=[];await load(c,g);if(valid(c,g))status(result.added+' élément(s) récupéré(s). Archive de sécurité créée. Les éléments existants sont conservés.');});}
 function renderSportPreview(r){
  const n=el('bkSportResult');n.replaceChildren();
  n.append(item('strong',r.recoverable+' ligne(s) récupérable(s) sans remplacement'));
  for(const key of ['sessions','matches','attendance','match_player_stats']){
   const t=r.summary[key];n.append(item('div',labels[key]+' : '+t.recoverable+' à récupérer · '+t.kept_or_blocked+' existante(s) ou non éligible(s)','bk-count'));
  }
  if(!adapter.ready())n.append(item('p','Attends la synchronisation avant de valider.','bk-bad'));
  n.append(item('p','Les lignes existantes ne sont jamais modifiées ; les conflits et les parents manquants restent à examiner.','hint'));
 }
 async function previewSport(){await run(async(c,g)=>{const r=currentRow();if(!r)return;state.sportPreview=null;el('bkSportResult').replaceChildren();status('Simulation sportive sans écriture…');
  const p=await adapter.rpc('coachpro_restore_sport_rows',{p_club:c.club,p_team:c.team,p_backup:r.id,p_apply:false,p_expected:null});
  if(!valid(c,g))return;if(!Number.isInteger(p?.recoverable)||p.recoverable<0||!/^[a-f0-9]{64}$/.test(p.expected||'')||!plain(p.summary))throw Error('Simulation non confirmée.');
  state.sportPreview=p;renderSportPreview(p);status('Simulation sportive terminée. Aucune donnée modifiée.');
 });}
 async function applySport(){
  const r=currentRow(),p=state.sportPreview;if(!r||!p?.recoverable||!adapter.ready())return status('Synchronise les données puis relance la simulation.',true);
  if(!root.confirm('Récupérer '+p.recoverable+' ligne(s) sportive(s) manquante(s) ? Une archive de sécurité est créée ; aucun remplacement.'))return;
  await run(async(c,g)=>{if(!adapter.ready())throw Error('Synchronisation en cours.');state.restoring=true;status('Sécurité avant récupération…');
   const result=await adapter.rpc('coachpro_restore_sport_rows',{p_club:c.club,p_team:c.team,p_backup:r.id,p_apply:true,p_expected:p.expected});
   if(!valid(c,g))return;if(result?.applied!==true||!uuid(result.safety_id)||result.recoverable!==p.recoverable)throw Error('Récupération non confirmée. Actualise et simule à nouveau.');
   state.sportPreview=null;state.restoring=false;const refreshed=await adapter.refresh();if(!valid(c,g))return;await load(c,g);
   if(valid(c,g))status(result.recoverable+' ligne(s) récupérée(s), archive de sécurité créée. '+(refreshed?'Données actualisées.':'Recharge la page avant une nouvelle saisie.'),!refreshed);
  });
 }
 function invalidatePreview(){state.preview=null;state.keys=[];el('bkPreviewResult').replaceChildren();controls();}
 function bind(){
  for(const id of ['bkPassword','bkPasswordConfirm'])el(id).addEventListener('input',()=>{passwordHint();if(!download)exportStatus();});
  el('bkIncludeMedia').addEventListener('change',discardDownload);
  el('bkDownload').addEventListener('click',e=>{if(!readyToSave()){e.preventDefault();return;}exportStatus('Téléchargement demandé. Vérifie le fichier dans Fichiers ou Téléchargements.');});
  el('bkShare').addEventListener('click',()=>void shareFile());
  el('bkCreate').addEventListener('click',()=>void createBackup());el('bkReload').addEventListener('click',()=>void open());el('bkAutoToggle').addEventListener('click',()=>void toggleAuto());el('bkSelect').addEventListener('change',e=>{clearPasswords();state.selected=e.target.value;renderSelected();});el('bkExport').addEventListener('click',()=>void exportArchive());el('bkFile').addEventListener('change',e=>void inspectFile(e));el('bkRecoverMedia').addEventListener('click',()=>void recoverMedia());el('bkPreview').addEventListener('click',()=>void preview());el('bkApply').addEventListener('click',()=>void apply());el('bkSportPreview').addEventListener('click',()=>void previewSport());el('bkSportApply').addEventListener('click',()=>void applySport());for(const k of Object.keys(modules))el('bk-module-'+k).addEventListener('change',invalidatePreview);reset();}
 return {bind,open,reset,isRestoring:()=>state.restoring,isBusy:()=>state.busy,active};
}
const api={create,canonical,equal,localMatches,mergeRecovered,sameScope,rowScope,payloadScope,countPayload,encryptArchive,decryptArchive,mediaRefs,collectMedia,verifyMedia,restoreMedia,modules,labels};root.CoachBackupCenter=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
