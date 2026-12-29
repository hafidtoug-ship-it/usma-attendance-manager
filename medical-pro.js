/* Coach TOUG Pro — online-only, scoped medical workspace. Clinical data never enters shared app storage. */
(function(root){
'use strict';
const labels={no_open_case:'Aucun dossier ouvert',unavailable:'Indisponible',adapted:'Travail adapté',training:'Entraînement collectif · match non validé',available:'Retour complet validé',closed_legacy:'Retour enregistré (ancien suivi)'};
const colors={no_open_case:'neutral',unavailable:'danger',adapted:'warning',training:'info',available:'success',closed_legacy:'neutral'};
const eventLabels={assessment:'Bilan / examen',treatment:'Séance de soins',rehab:'Rééducation',test:'Test fonctionnel',referral:'Orientation médicale',followup:'Contrôle / suivi',status:'Changement de disponibilité',correction:'Rectificatif'};
const certLabels={non_fourni:'En attente / non fourni',recu:'Reçu',a_renouveler:'À renouveler',non_requis:'Non requis'};
const docLabels={certificate:'Certificat',exam:'Compte rendu d’examen',report:'Rapport médical',other:'Autre document'};
const sides={'':'Non précisé',left:'Gauche',right:'Droite',bilateral:'Bilatéral',na:'Sans latéralité'};
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const same=(a,b)=>!!a&&!!b&&a.uid===b.uid&&a.club===b.club&&a.team===b.team&&a.mode===b.mode;
const validScope=c=>!!c&&uuid(c.uid)&&uuid(c.club)&&uuid(c.team)&&['kin','coach','player'].includes(c.mode);
const date=v=>v?String(v).slice(0,10).split('-').reverse().join('/'):'—';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Algiers',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const safeList=v=>Array.isArray(v)?v:[];
const badge=s=>'<span class="mp-badge '+esc(colors[s]||'neutral')+'">'+esc(labels[s]||'Non renseigné')+'</span>';
function validateOverview(data,mode){
 if(!data||data.mode!==mode||!Array.isArray(data.players))throw Error('Espace médical non autorisé.');
 if(mode==='coach'&&('cases' in data||'legacy' in data))throw Error('Réponse médicale non conforme.');
 const allowedHistory=['id','player_id','onset','expected_return','actual_return','certificate_status','origin','status','legacy_readable','can_record_return','record_version'];
 if('history' in data&&(!Array.isArray(data.history)||data.history.some(h=>!h||!uuid(h.id)||!uuid(h.player_id)||Object.keys(h).some(k=>!allowedHistory.includes(k)))))throw Error('Historique médical non conforme.');
 return data;
}
function summary(players){const rows=safeList(players).filter(p=>p.is_active!==false);return {total:rows.length,unavailable:rows.filter(p=>p.status==='unavailable').length,adapted:rows.filter(p=>p.status==='adapted').length,training:rows.filter(p=>p.status==='training').length,clear:rows.filter(p=>p.status==='no_open_case').length};}
function opts(values,selected){return Object.entries(values).map(([k,v])=>'<option value="'+esc(k)+'"'+(k===selected?' selected':'')+'>'+esc(v)+'</option>').join('');}
function field(name,label,value='',type='text',attrs=''){return '<label class="mp-field"><span>'+esc(label)+'</span><input type="'+esc(type)+'" name="'+esc(name)+'" value="'+esc(value)+'" '+attrs+'></label>';}
function area(name,label,value='',placeholder='',max=8000){return '<label class="mp-field mp-wide"><span>'+esc(label)+'</span><textarea name="'+esc(name)+'" rows="3" maxlength="'+max+'" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea></label>';}
function select(name,label,values,selected){return '<label class="mp-field"><span>'+esc(label)+'</span><select name="'+esc(name)+'">'+opts(values,selected)+'</select></label>';}
function panel(title,sub,body){return '<section class="panel mp-panel"><div class="mp-panel-head"><h2>'+esc(title)+'</h2>'+(sub?'<span class="hint">'+esc(sub)+'</span>':'')+'</div>'+body+'</section>';}
function btn(label,action,id='',style='ghost'){return '<button type="button" class="'+style+' sm" data-mp-action="'+esc(action)+'" data-mp-id="'+esc(id)+'">'+esc(label)+'</button>';}
function form(action,inner){return '<form class="mp-form" data-mp-form="'+esc(action)+'" autocomplete="off">'+inner+'</form>';}
function submit(text){return '<button class="primary" type="submit">'+esc(text)+'</button>';}
const blank='<p class="hint">Aucun élément enregistré.</p>';
function create(adapter,el){
 let state={ctx:null,gen:0,busy:false,data:null,detail:null,selected:null,legacyDetail:null,legacySelected:null,filter:'all',query:'',historyFilter:'all',historyPlayer:'all',message:'',error:false,dirty:false};
 function clear(){state={ctx:null,gen:state.gen+1,busy:false,data:null,detail:null,selected:null,legacyDetail:null,legacySelected:null,filter:'all',query:'',historyFilter:'all',historyPlayer:'all',message:'',error:false,dirty:false};el.replaceChildren();}
 function alive(c,g){return state.gen===g&&same(c,state.ctx)&&same(c,adapter.scope());}
 function isCurrent(){return validScope(state.ctx)&&same(state.ctx,adapter.scope());}
 function name(id){return state.data?.players?.find(p=>p.id===id)?.full_name||'Joueuse';}
 function playerOptions(){return {'':'Choisir une joueuse',...Object.fromEntries(safeList(state.data?.players).filter(p=>p.is_active!==false).map(p=>[p.id,(p.player_number??'')+' · '+p.full_name]))};}
 function notice(message,error=false){state.message=message;state.error=error;const n=el.querySelector('[data-mp-message]');if(n){n.textContent=message;n.className='mp-notice '+(error?'mp-error':'');}}
 function busy(value){state.busy=value;el.querySelectorAll('button,input,select,textarea').forEach(n=>{if(value){if(!n.disabled){n.disabled=true;n.dataset.mpDisabled='1';}}else if(n.dataset.mpDisabled==='1'){n.disabled=false;delete n.dataset.mpDisabled;}});}
 async function rpc(action,args={}){const c=state.ctx;if(!validScope(c))throw Error('Connexion médicale indisponible.');return adapter.rpc(action,{club:c.club,team:c.team,...args});}
 function confirmLeave(){return !state.dirty||root.confirm('Des modifications du dossier ne sont pas enregistrées. Quitter sans les conserver ?');}
 async function run(work,{clearOnError=false}={}){if(state.busy||!isCurrent())return;const c=state.ctx,g=state.gen;busy(true);try{await work(c,g);}catch(e){if(alive(c,g)){if(clearOnError){state.data=null;state.detail=null;state.selected=null;state.legacyDetail=null;state.legacySelected=null;state.dirty=false;render();}notice(e?.message||'Opération refusée.',true);}}finally{if(alive(c,g))busy(false);}}
 async function load(c,g){
  const v=await rpc(c.mode==='player'?'status':'overview');if(!alive(c,g))return false;
  state.data=c.mode==='player'?{mode:'player',players:safeList(v)}:validateOverview(v,c.mode);
  if(c.mode==='coach'){adapter.onSportsStatus?.(state.data.players,c);if(state.legacySelected){const detail=await rpc('legacy_detail',{id:state.legacySelected});if(!alive(c,g))return false;state.legacyDetail=detail;}}
  if(c.mode==='kin'&&state.selected){const detail=await rpc('detail',{id:state.selected});if(!alive(c,g))return false;state.detail=detail;}
  state.dirty=false;render();return true;
 }
 async function open(){
  const c=adapter.scope();
  if(!validScope(c)){clear();el.innerHTML=panel('Suivi médical','Connexion obligatoire','<p>Connecte-toi avec ton compte autorisé.</p>');return;}
  if(!same(c,state.ctx)){clear();state.ctx=c;}else if(state.busy)return;
  if(state.dirty&&!confirmLeave())return;
  render();await run(async(c,g)=>{notice('Chargement sécurisé…');if(await load(c,g))notice('Données synchronisées.');},{clearOnError:true});
 }
 function kpis(players){const s=summary(players);return '<div class="mp-kpis">'+[['Effectif actif',s.total,''],['Indisponibles',s.unavailable,'danger'],['Travail adapté',s.adapted,'warning'],['Retour progressif',s.training,'info'],['Sans dossier ouvert',s.clear,'success']].map(([t,v,c])=>'<div class="mp-kpi '+c+'"><span>'+esc(t)+'</span><strong>'+v+'</strong></div>').join('')+'</div>';}
 function rosterRows(rows){
  return safeList(rows).filter(p=>p.is_active!==false).map(p=>'<div class="mp-roster-row"><div><b>'+esc(p.full_name)+'</b><span class="hint">N° '+esc(p.player_number??'—')+'</span></div><div>'+badge(p.status)+(p.expected_return?'<div class="hint">Retour estimé : '+date(p.expected_return)+'</div>':'')+'</div><div class="mp-restrictions">'+safeList(p.restrictions).map(r=>'<div>'+esc(r)+'</div>').join('')+(p.status==='no_open_case'?'<span class="hint">Ne vaut pas certificat médical.</span>':'')+'</div></div>').join('')||blank;
 }
 function reports(){
  const rr=safeList(state.data?.reports),kin=state.ctx.mode==='kin';
  return rr.map(r=>'<article class="mp-entry"><div class="mp-entry-head"><strong>'+esc(name(r.player_id))+'</strong><span class="hint">'+date(r.report_date)+' · '+(r.reviewed_at?'Examiné':'À examiner')+'</span></div><p class="mp-pre">'+esc(r.reason)+'</p>'+(kin&&!r.reviewed_at?btn('Marquer examiné','review_report',r.id,'primary'):'')+'</article>').join('')||blank;
 }
 function legacyToggle(h){
  if(!h.can_record_return)return '<span class="hint">Statut géré par le kiné</span>';
  return '<label class="mp-check mp-return"><input type="checkbox" data-mp-legacy-return="'+esc(h.id)+'" '+(h.actual_return?'checked':'')+'><span>'+ (h.actual_return?'Retour enregistré':'Cocher pour enregistrer le retour à la disponibilité')+'</span></label>';
 }
 function legacyDetailPanel(){
  const h=state.legacyDetail;if(!h)return '';
  const summary='<div class="mp-history-meta"><div><span class="hint">Survenue</span><b>'+date(h.injury_date)+'</b></div><div><span class="hint">Retour estimé</span><b>'+date(h.expected_return)+'</b></div><div><span class="hint">Retour effectif enregistré</span><b>'+date(h.actual_return)+'</b></div><div><span class="hint">Certificat</span><b>'+esc(certLabels[h.certificate_status]||'Non renseigné')+'</b></div></div>';
  const entries=safeList(h.decisions).map(r=>'<article class="mp-entry"><strong>'+(r.new_return?'Retour enregistré le '+date(r.new_return):'Dossier rouvert')+'</strong><div class="hint">Décision saisie le '+date(r.at)+(r.previous_return?' · Ancien retour : '+date(r.previous_return):'')+'</div>'+(r.reference?'<p class="mp-pre">'+esc(r.reference)+'</p>':'')+'</article>').join('');
  return '<div data-mp-legacy-detail>'+panel('Dossier historique — '+name(h.player_id),'Saisie d’origine conservée',summary+'<h3>Blessure / motif d’origine</h3><p class="mp-pre">'+esc(h.injury||'Non renseigné')+'</p><h3>Notes d’origine</h3><p class="mp-pre">'+esc(h.notes||'Aucune note')+'</p>'+
  (h.can_record_return?'<div class="mp-grid">'+field('return_date','Date de retour',h.actual_return||today(),'date','data-mp-return-date '+(h.actual_return?'disabled':''))+field('reference','Référence / observation de reprise (facultatif)','','text','data-mp-return-reference maxlength="500"')+'</div>'+legacyToggle(h)+'<p class="hint">Enregistre uniquement une disponibilité sportive après avoir vérifié les conditions de reprise. Les autres dossiers ouverts continuent à bloquer la disponibilité.</p>':'<p class="hint">Ce dossier a été repris par le kiné. Les notes d’origine restent lisibles ; le statut est désormais géré par le professionnel.</p>')+
  (entries?'<h3>Historique des décisions de disponibilité</h3>'+entries:'')+
  btn('Fermer le dossier','close_legacy'))+'</div>';
 }
 function historyRows(){
  const hist=safeList(state.data?.history);
  const list=hist.filter(h=>(state.historyPlayer==='all'||h.player_id===state.historyPlayer)&&(state.historyFilter==='all'||(state.historyFilter==='closed'?!!h.actual_return:!h.actual_return)));
  return list.map(h=>'<article class="mp-entry"><div class="mp-entry-head"><div><strong>'+esc(name(h.player_id))+'</strong><div class="hint">'+(h.origin==='legacy'?'Ancien suivi':'Suivi professionnel')+' · Survenue : '+date(h.onset)+'</div></div>'+badge(h.status)+'</div><div class="mp-history-meta"><div><span class="hint">Retour estimé</span><b>'+date(h.expected_return)+'</b></div><div><span class="hint">Retour enregistré</span><b>'+date(h.actual_return)+'</b></div><div><span class="hint">Certificat (état)</span><b>'+esc(certLabels[h.certificate_status]||'Non renseigné')+'</b></div></div><div class="mp-entry-head mp-history-actions">'+(h.legacy_readable?btn('Ouvrir le dossier','legacy_detail',h.id):'<span class="hint">Dossier clinique réservé au kiné</span>')+legacyToggle(h)+'</div></article>').join('')||'<p class="hint">Aucun suivi correspondant aux filtres.</p>';
 }
 function historyPanel(){
  if(!Array.isArray(state.data?.history))return panel('Historique des suivis médicaux','Disponibilités sportives','<p class="hint">Historique non chargé. Actualise la page.</p>');
  const hist=state.data.history,players=Object.fromEntries([...new Set(hist.map(h=>h.player_id))].map(id=>[id,name(id)]));
  const count=hist.filter(h=>!h.actual_return).length;
  return panel('Historique des suivis médicaux',hist.length+' dossier(s) · '+count+' ouvert(s) · '+(hist.length-count)+' clôturé(s)',
   '<div class="mp-filters"><label class="mp-field"><span>Joueuse</span><select data-mp-history-player>'+opts({all:'Toutes les joueuses',...players},state.historyPlayer)+'</select></label><label class="mp-field"><span>État</span><select data-mp-history-filter>'+opts({all:'Tous les suivis',open:'Dossiers ouverts',closed:'Dossiers clôturés'},state.historyFilter)+'</select></label></div><div data-mp-history-rows>'+(hist.length?historyRows():'<p class="hint">Aucun suivi enregistré pour cette équipe.</p>')+'</div><p class="hint">Ouvre un ancien dossier pour relire son motif et ses notes d’origine. La coche enregistre la disponibilité sportive après confirmation. Les nouvelles notes cliniques et les documents du kiné restent confidentiels.</p>');
 }
 function coachPanel(){
  const staff=safeList(state.data.staff);
  return historyPanel()+legacyDetailPanel()+(!staff.some(s=>s.eligible)?panel('Nouveau suivi sportif','En attendant la désignation du kiné · observations du staff',form('legacy_create','<div class="mp-grid">'+select('player_id','Joueuse',playerOptions(),'')+field('injury','Blessure / motif signalé','','text','required maxlength="200"')+field('injury_date','Date de survenue',today(),'date','required')+field('expected_return','Retour estimé','','date')+select('certificate_status','État du certificat',certLabels,'non_fourni')+area('notes','Observations du coach','','Consigne sportive ou motif signalé (pas de diagnostic professionnel)',2000)+'</div>'+submit('Enregistrer le suivi sportif'))):'')+panel('Disponibilité de l’effectif','Informations sportives uniquement',rosterRows(state.data.players))+
    panel('Kinésithérapeute désigné','Compte individuel · accès à cette équipe',
    (staff.map(s=>'<article class="mp-entry"><div class="mp-entry-head"><div><b>'+esc(s.name||'Kinésithérapeute')+'</b><div class="hint">'+esc(s.email||'')+' · '+(s.eligible?'Accès actif':'Accès suspendu')+'</div></div>'+btn('Retirer l’accès','revoke_staff',s.id)+'</div></article>').join('')||'<p class="hint">Aucun kinésithérapeute désigné. Le professionnel doit d’abord créer et vérifier son propre compte CoachPro indépendant.</p>')+
    form('assign','<div class="mp-grid">'+field('email','Adresse email du compte','','email','required maxlength="254"')+'</div>'+submit('Désigner le kiné')))+
    panel('Signalement au kiné','Indique uniquement le besoin sportif, pas un diagnostic.',
     form('report','<div class="mp-grid">'+select('player_id','Joueuse',playerOptions(),'')+area('reason','Situation observée','','Ex. douleur signalée pendant la séance, demande de contrôle',1000)+'</div>'+submit('Transmettre au kiné')))+
    panel('Mes signalements','Historique des demandes transmises',reports());
 }
 function caseList(){
  const all=safeList(state.data.cases);const f=state.filter,q=state.query.toLocaleLowerCase('fr');
  const rows=all.filter(c=>(f==='all'||(f==='closed'?!!c.closed_at:!c.closed_at))&&(!q||(name(c.player_id)+' '+c.title).toLocaleLowerCase('fr').includes(q)));
  return '<div class="mp-filters"><label class="mp-field"><span>Rechercher</span><input type="search" data-mp-search value="'+esc(state.query)+'" placeholder="Joueuse ou dossier"></label><label class="mp-field"><span>État</span><select data-mp-filter>'+opts({active:'Dossiers ouverts',closed:'Dossiers clôturés',all:'Tous les dossiers'},state.filter)+'</select></label></div><div data-mp-cases>'+caseRows(rows)+'</div>';
 }
 function caseRows(rows){return rows.map(c=>'<article class="mp-entry"><div class="mp-entry-head"><div><strong>'+esc(name(c.player_id))+' · '+esc(c.title)+'</strong><div class="hint">Survenue : '+date(c.onset)+(c.next_visit?' · Contrôle : '+date(c.next_visit):'')+(c.certificate_expiry?' · Certificat : '+date(c.certificate_expiry):'')+'</div></div>'+badge(c.status)+'</div>'+btn('Ouvrir le dossier','detail',c.id,c.id===state.selected?'primary':'ghost')+'</article>').join('')||blank;}
 function listFilter(){const target=el.querySelector('[data-mp-cases]');if(!target)return;const q=state.query.toLocaleLowerCase('fr');target.innerHTML=caseRows(safeList(state.data.cases).filter(c=>(state.filter==='all'||(state.filter==='closed'?!!c.closed_at:!c.closed_at))&&(!q||(name(c.player_id)+' '+c.title).toLocaleLowerCase('fr').includes(q))));}
 function detailPanel(){
  const c=state.detail?.case;if(!c)return '';
  const ro=!!c.closed_at;
  const fields='<div class="mp-grid">'+field('title','Intitulé clinique',c.title,'text','required maxlength="200"')+
      field('body_region','Région anatomique',c.body_region,'text','maxlength="100"')+select('side','Côté',sides,c.side)+
      area('circumstances','Circonstances / mécanisme',c.circumstances)+area('assessment','Bilan clinique / examens / diagnostic communiqué',c.assessment,'Observations et informations du professionnel',12000)+
      area('clinical_plan','Plan de soins / objectifs de rééducation',c.clinical_plan,'Objectifs, exercices prescrits et progression',12000)+'</div>'+
      '<h3>Disponibilité sportive</h3><div class="mp-grid">'+select('status','Statut',Object.fromEntries(Object.entries(labels).filter(([s])=>s!=='no_open_case'&&s!=='closed_legacy')),c.status)+
      field('expected_return','Retour estimé',c.expected_return||'','date')+field('next_visit','Prochain contrôle',c.next_visit||'','date')+
      area('sport_restrictions','Restrictions communicables au coach et à la joueuse',c.sport_restrictions,'Uniquement les restrictions utiles à la pratique — pas de diagnostic.',500)+'</div>'+
      '<h3>Certificat et retour au jeu</h3><div class="mp-grid">'+select('certificate_status','Certificat',certLabels,c.certificate_status)+field('certificate_date','Date du document',c.certificate_date||'','date')+field('certificate_expiry','Échéance du document',c.certificate_expiry||'','date')+
      area('clearance_reference','Référence de la décision professionnelle (privée)',c.clearance_reference,'Nom / date / référence de l’avis du médecin lorsque nécessaire.',1000)+'</div>'+
      '<label class="mp-check"><input type="checkbox" name="ack_clearance" '+(ro?'checked':'')+'><span>Je confirme avoir obtenu et documenté l’autorisation professionnelle requise pour le retour complet au jeu. L’application ne délivre aucune autorisation médicale.</span></label>';
  const history=safeList(state.detail.events).map(e=>'<article class="mp-entry"><div class="mp-entry-head"><b>'+esc(eventLabels[e.kind]||e.kind)+'</b><span class="hint">'+date(e.event_date)+' · '+esc(e.author_name)+'</span></div>'+(e.pain==null?'':'<div class="hint">Douleur déclarée : '+esc(e.pain)+'/10</div>')+[['Observations / mesures',e.observations],['Soins / exercices',e.intervention],['Réponse / progression',e.response],['Suite prévue',e.next_plan]].filter(([,v])=>v).map(([t,v])=>'<div class="mp-pre"><b>'+esc(t)+' :</b> '+esc(v)+'</div>').join('')+'</article>').join('')||blank;
  const documents=safeList(state.detail.documents).map(f=>'<article class="mp-entry"><div class="mp-entry-head"><div><strong>'+esc(docLabels[f.kind]||'Document')+' · '+esc(f.file_name)+'</strong><div class="hint">'+date(f.created_at)+' · '+Math.ceil(f.bytes/1024)+' Ko</div></div>'+btn('Télécharger','get_document',f.id)+'</div></article>').join('')||blank;
  const docForm='<h3>Documents médicaux confidentiels</h3>'+form('add_document','<div class="mp-grid">'+select('kind','Type de document',docLabels,'certificate')+'<label class="mp-field"><span>Fichier PDF, JPG ou PNG · 2 Mo maximum</span><input name="file" type="file" accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png" required></label></div>'+submit('Joindre le document'))+documents;
  return panel(name(c.player_id)+' — '+c.title,'Dossier strictement clinique · survenue '+date(c.onset),badge(c.status)+
    '<div class="mp-detail">'+(ro?'<p class="hint">Dossier clôturé le '+date(c.closed_at)+'. L’historique reste conservé ; les rectificatifs peuvent être ajoutés au journal.</p><fieldset disabled>'+fields+'</fieldset>':form('update_case',fields+submit('Enregistrer le bilan et le statut')))+'</div>'+
    '<h3>Journal des prises en charge</h3>'+form('add_event','<div class="mp-grid">'+field('event_date','Date',today(),'date','required')+select('kind','Type',ro?{correction:'Rectificatif'}:Object.fromEntries(Object.entries(eventLabels).filter(([k])=>k!=='status')),ro?'correction':'treatment')+field('pain','Douleur déclarée /10','','number','min="0" max="10" step="1"')+
      area('observations','Observations / mesures fonctionnelles')+area('intervention','Soins réalisés / exercices de rééducation')+area('response','Tolérance / progression')+area('next_plan','Suite prévue / consignes')+'</div>'+submit('Ajouter au journal'))+history+docForm);
 }
 function kinPanel(){
 const cases=safeList(state.data.cases),d=today(),due=cases.filter(c=>!c.closed_at&&c.next_visit&&c.next_visit<=d),certs=cases.filter(c=>!c.closed_at&&c.certificate_expiry&&c.certificate_expiry<=d);
 return panel('À traiter','Rendez-vous, certificats et signalements',
  '<div class="mp-kpis"><div class="mp-kpi warning"><span>Contrôles à échéance</span><strong>'+due.length+'</strong></div><div class="mp-kpi danger"><span>Certificats à vérifier</span><strong>'+certs.length+'</strong></div><div class="mp-kpi info"><span>Signalements à examiner</span><strong>'+safeList(state.data.reports).filter(r=>!r.reviewed_at).length+'</strong></div></div>'+
  [...new Map([...due,...certs].map(c=>[c.id,c])).values()].map(c=>'<div class="mp-entry"><b>'+esc(name(c.player_id))+' · '+esc(c.title)+'</b> '+btn('Ouvrir','detail',c.id)+'</div>').join(''))+
  panel('Ouvrir une prise en charge','Une blessure / un épisode = un dossier',form('create_case','<div class="mp-grid">'+select('player_id','Joueuse',playerOptions(),'')+field('title','Intitulé clinique','','text','required maxlength="200"')+field('onset','Date de survenue',today(),'date','required')+'</div>'+submit('Créer le dossier médical')))+
  panel('Dossiers médicaux','Suivi actif et historique',caseList())+
  (safeList(state.data.legacy).length?panel('Dossiers historiques à reprendre','Les anciens dossiers sont conservés. Reprendre un dossier pour poursuivre son suivi.',
    state.data.legacy.map(m=>'<article class="mp-entry"><div class="mp-entry-head"><div><b>'+esc(name(m.player_id))+' · '+esc(m.injury||'Dossier historique')+'</b><div class="hint">'+date(m.injury_date)+' · '+(m.actual_return?'Clôturé · retour enregistré : '+date(m.actual_return):'Ouvert · retour estimé : '+date(m.expected_return))+' · Certificat : '+esc(certLabels[m.certificate_status]||'Non renseigné')+'</div></div>'+btn('Reprendre le dossier','adopt_legacy',m.id)+'</div></article>').join('')):'')+
  detailPanel()+panel('Signalements du staff','Demandes à examiner',reports());
 }
 function render(){
  if(!state.ctx)return;
  const mode=state.ctx.mode;
  const header='<div class="panel mp-hero"><div><span class="mp-eyebrow">'+(mode==='kin'?'ESPACE KINÉSITHÉRAPEUTE':mode==='player'?'MON SUIVI':'COORDINATION MÉDICALE')+'</span><h2>'+ (mode==='kin'?'Centre médical & rééducation':mode==='player'?'Ma disponibilité sportive':'Suivi médical & disponibilité')+'</h2><span class="hint">'+esc(adapter.scopeLabel())+'</span></div><div>'+btn('Actualiser','refresh')+'</div><p class="hint mp-wide">'+(mode==='kin'?'Données cliniques confidentielles. Aucune synchronisation hors ligne ni accès aux autres modules du club.':mode==='player'?'Tu consultes uniquement les informations sportives qui te concernent.':'Le kiné gère ses dossiers cliniques. Le staff peut enregistrer le retour sportif des anciens dossiers non repris. Tes anciens suivis et leurs notes d’origine restent consultables. Les nouveaux diagnostics et notes de soins du kiné restent privés.')+'</p></div><div class="mp-notice" data-mp-message role="status" aria-live="polite">'+esc(state.message)+'</div>';
  el.innerHTML=header+(state.data?(mode==='player'?panel('Ma situation','Selon le suivi enregistré',rosterRows(state.data.players)):kpis(state.data.players)+(mode==='kin'?kinPanel():coachPanel())):'');
  if(state.busy)busy(true);
 }
 async function mutate(action,args,id,detailAfter=false){
  await run(async(c,g)=>{notice('Enregistrement sécurisé…');const v=await rpc(action,args);if(!alive(c,g))return;if(!v?.ok||!uuid(v.id))throw Error('Écriture non confirmée. Actualise avant de réessayer.');
  if(detailAfter)state.selected=id||v.id;state.dirty=false;if(await load(c,g)){notice('Enregistré et vérifié.');if(detailAfter)el.querySelector('.mp-detail')?.scrollIntoView({behavior:'smooth',block:'start'});}});
 }
 el.addEventListener('submit',e=>{
  const f=e.target.closest('[data-mp-form]');if(!f)return;e.preventDefault();if(state.busy||!isCurrent())return;
  const a=f.dataset.mpForm,c=state.detail?.case,args=Object.fromEntries(new FormData(f));for(const k of ['expected_return','next_visit','certificate_date','certificate_expiry'])if(k in args&&!args[k])args[k]=null;
  if(state.ctx.mode==='coach'&&!['assign','report','legacy_create'].includes(a)||state.ctx.mode==='kin'&&!['create_case','update_case','add_event','add_document'].includes(a)||state.ctx.mode==='player')return;
  if((a==='report'||a==='create_case'||a==='legacy_create')&&!uuid(args.player_id)){notice('Choisis une joueuse.',true);return;}
  if(a==='assign'&&!root.confirm('Attribuer à ce compte un accès aux dossiers médicaux confidentiels de cette équipe ?'))return;
  if(a==='update_case'){if(!c||c.closed_at)return;args.id=c.id;args.expected_updated_at=c.updated_at;args.ack_clearance=!!f.querySelector('[name=ack_clearance]')?.checked;if(args.status==='available'&&(!args.ack_clearance||!root.confirm('Confirmer la clôture de ce dossier et le retour complet après validation professionnelle ?')))return;}
  if(a==='add_document'){
    if(!c)return;const file=args.file;if(!file||!file.size||file.size>2097152){notice('Choisis un fichier PDF, JPG ou PNG de 2 Mo maximum.',true);return;}
    const mime=file.type||(/\.pdf$/i.test(file.name)?'application/pdf':/\.jpe?g$/i.test(file.name)?'image/jpeg':/\.png$/i.test(file.name)?'image/png':'');
    if(!['application/pdf','image/jpeg','image/png'].includes(mime)){notice('Format de fichier non accepté.',true);return;}
    if(el.querySelector('[data-mp-form=update_case]')?.dataset.mpDirty==='1'&&!root.confirm('Joindre le document sans enregistrer les changements du bilan ?'))return;
    if(!root.confirm('Joindre ce document au dossier médical confidentiel de cette joueuse ?'))return;
    void run(async(ctx,g)=>{notice('Transfert confidentiel…');const bytes=new Uint8Array(await file.arrayBuffer());if(!alive(ctx,g))return;let binary='';for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));const v=await rpc('add_document',{id:c.id,kind:args.kind,file_name:file.name.slice(0,160),mime,data:root.btoa(binary)});if(!alive(ctx,g))return;if(!v?.ok||!uuid(v.id))throw Error('Document non confirmé.');state.dirty=false;if(await load(ctx,g))notice('Document joint et vérifié.');});return;
  }
  if(a==='add_event'){if(!c)return;if(state.dirty&&el.querySelector('[data-mp-form=update_case]')?.dataset.mpDirty==='1'&&!root.confirm('Les modifications du bilan ne sont pas enregistrées. Ajouter uniquement cette entrée au journal et recharger le dossier ?'))return;args.id=c.id;}
  if(a==='legacy_create'){void run(async(ctx,g)=>{notice('Enregistrement du suivi sportif…');const v=await rpc(a,args);if(!alive(ctx,g))return;if(!v?.ok||!uuid(v.id))throw Error('Suivi non confirmé.');state.legacySelected=v.id;state.dirty=false;if(await load(ctx,g)){notice('Suivi enregistré.');el.querySelector('[data-mp-legacy-detail]')?.scrollIntoView({behavior:'smooth',block:'start'});}});return;}
  void mutate(a,args,c?.id&&(a==='update_case'||a==='add_event')?c.id:null,['create_case','update_case','add_event'].includes(a));
 });
 el.addEventListener('click',e=>{
  const b=e.target.closest('[data-mp-action]');if(!b||state.busy||!isCurrent())return;const a=b.dataset.mpAction,id=b.dataset.mpId;
  if(a==='refresh'){void open();return;}
  if(a==='close_legacy'&&state.ctx.mode==='coach'){state.legacySelected=null;state.legacyDetail=null;render();return;}
  if(!uuid(id))return;
  if(a==='legacy_detail'&&state.ctx.mode==='coach'){
    if(!confirmLeave())return;void run(async(ctx,g)=>{notice('Ouverture du dossier historique…');const v=await rpc('legacy_detail',{id});if(!alive(ctx,g))return;if(!v||v.id!==id)throw Error('Dossier inaccessible.');state.legacySelected=id;state.legacyDetail=v;state.dirty=false;render();notice('Dossier historique chargé.');el.querySelector('[data-mp-legacy-detail]')?.scrollIntoView({behavior:'smooth',block:'start'});},{clearOnError:true});return;
  }
  if(a==='detail'&&state.ctx.mode==='kin'){if(!confirmLeave())return;void run(async(c,g)=>{notice('Ouverture du dossier…');const v=await rpc('detail',{id});if(!alive(c,g))return;state.selected=id;state.detail=v;state.dirty=false;render();notice('Dossier chargé.');el.querySelector('.mp-detail')?.scrollIntoView({behavior:'smooth',block:'start'});},{clearOnError:true});}
  if(a==='get_document'&&state.ctx.mode==='kin'&&state.detail?.case){
    void run(async(ctx,g)=>{notice('Lecture du fichier confidentiel…');const v=await rpc('get_document',{id:state.detail.case.id,document_id:id});if(!alive(ctx,g))return;if(v?.id!==id||typeof v.data!=='string')throw Error('Document inaccessible.');const bytes=Uint8Array.from(root.atob(v.data),x=>x.charCodeAt(0));const url=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));const link=document.createElement('a');link.href=url;link.download=String(v.file_name||'document-medical').replace(/[\\/:*?"<>|]/g,'_');link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);notice('Téléchargement déclenché. Conserve ce fichier confidentiel sur un appareil sécurisé.');});return;
  }
  if(a==='adopt_legacy'&&state.ctx.mode==='kin'&&confirmLeave()&&root.confirm('Reprendre ce dossier historique sans le supprimer ?'))void mutate(a,{id},null,true);
  if(a==='review_report'&&state.ctx.mode==='kin'&&confirmLeave())void mutate(a,{id});
  if(a==='revoke_staff'&&state.ctx.mode==='coach'&&root.confirm('Retirer immédiatement l’accès médical à ce professionnel ? Les dossiers et ses interventions resteront conservés.'))void mutate(a,{id});
 });
 el.addEventListener('input',e=>{if(e.target.matches('[data-mp-search]')){state.query=e.target.value;listFilter();return;}const f=e.target.closest('[data-mp-form]');if(f){state.dirty=true;f.dataset.mpDirty='1';}});
 el.addEventListener('change',e=>{
 if(e.target.matches('[data-mp-legacy-return]')){
   const box=e.target,id=box.dataset.mpLegacyReturn,h=safeList(state.data?.history).find(x=>x.id===id),available=box.checked;
   if(!h||!h.can_record_return||state.ctx?.mode!=='coach'||!isCurrent()||state.busy){box.checked=!!h?.actual_return;return;}
   const inside=box.closest('[data-mp-legacy-detail]');
   const returnDate=available?(inside?inside.querySelector('[data-mp-return-date]')?.value:today()):null;
   const reference=inside?.querySelector('[data-mp-return-reference]')?.value||'';
   if(!root.confirm(available?'Confirmer le retour sportif de cette joueuse après vérification des conditions de reprise et de l’autorisation professionnelle requise ? Ce n’est pas une autorisation médicale délivrée par CoachPro.':'Rouvrir ce dossier et signaler une indisponibilité ? La date du retour précédent restera conservée.')){box.checked=!!h.actual_return;return;}
   if(inside&&available&&!returnDate){box.checked=!!h.actual_return;notice('Indique la date de retour.',true);return;}
   box.checked=!!h.actual_return;
   void run(async(ctx,g)=>{notice('Enregistrement de la disponibilité…');const v=await rpc('legacy_return',{id,available,record_version:h.record_version??null,return_date:returnDate,reference,acknowledged:true});if(!alive(ctx,g))return;if(!v?.ok||v.id!==id)throw Error('Retour non confirmé.');if(await load(ctx,g)){const p=safeList(v.player)[0];notice(available?(p&&p.open_count>0?'Retour enregistré pour ce dossier. Un autre dossier reste ouvert : la joueuse n’est pas pleinement disponible.':'Retour sportif enregistré pour ce dossier.'): 'Dossier rouvert. L’ancien retour est conservé dans l’historique.');}});
   return;
 }
 if(e.target.matches('[data-mp-filter]')){state.filter=e.target.value;listFilter();}else if(e.target.matches('[data-mp-history-player],[data-mp-history-filter]')){if(e.target.matches('[data-mp-history-player]'))state.historyPlayer=e.target.value;else state.historyFilter=e.target.value;const n=el.querySelector('[data-mp-history-rows]');if(n)n.innerHTML=historyRows();}});
 return {open,clear,confirmLeave,active:()=>!!state.ctx};
}
const api={create,labels,summary,validScope,same,validateOverview,esc};root.CoachMedicalPro=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
