(function(){
 'use strict';
 const C=globalThis.CoachOffline,$=id=>document.getElementById(id);
 let opened=null,env=null,generation=0,busy=false,lastUse=Date.now(),hiddenAt=0;
 const API='https://zwlatbukmunifussdber.supabase.co',PUBLIC_KEY='sb_publishable_DA0ah_EGpte69p6bngFEDg_ViYDW43Y',PROD='hafidtougbasket.vercel.app';
 function network(){return navigator.onLine!==false;}
 function fmt(t){return new Date(t).toLocaleString('fr-DZ',{dateStyle:'medium',timeStyle:'short'});}
 function setNetwork(){ $('ovNetwork').textContent=network()?'Réseau disponible · contrôle du serveur nécessaire pour actualiser':'Hors connexion · aucune écriture vers le club';if(opened)$('ovRefresh').disabled=busy||!network();}
 function lockedInfo(){
   const current=C?.read();const available=current&&current.expires_at>Date.now();
   $('ovInfo').textContent=!C?'Le module hors ligne n’est pas disponible. Reconnecte-toi.':available?'Copie disponible jusqu’au '+fmt(current.expires_at)+'.':current?'Copie expirée. Reconnecte-toi pour en préparer une nouvelle.':'Aucune copie téléchargée. Ouvre la rubrique Hors connexion dans Coach TOUG Pro lorsqu’Internet est disponible.';
   $('ovForm').hidden=!available;$('ovUnlock').disabled=!available||busy;$('ovDelete').disabled=!C||!(()=>{try{return localStorage.getItem(C.KEY);}catch{return null;}})();
 }
 function lock(message=''){
   generation++;opened=null;env=null;busy=false;$('ovPassword').value='';$('ovUnlocked').hidden=true;$('ovLocked').hidden=false;
   for(const id of ['ovTeam','ovDates','ovSessions','ovMatches','ovRefreshStatus'])$(id).textContent='';
   $('ovError').hidden=!message;$('ovError').textContent=message;lockedInfo();setNetwork();
 }
 function row(date,time,title,place){
   const a=document.createElement('article');a.className='entry';
   const d=document.createElement('div');d.className='date';d.textContent=date+(time?' · '+time:'');
   const b=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('small');h.textContent=title;p.textContent=place||'Lieu non renseigné';b.append(h,p);a.append(d,b);return a;
 }
 function list(id,items,make,empty){const node=$(id);node.textContent='';if(!items.length){const p=document.createElement('p');p.className='hint';p.textContent=empty;node.append(p);return;}for(const x of items)node.append(make(x));}
 function render(message){
   if(!opened)return;const s=opened.snapshot;if(s.expires_at<=Date.now()){lock('Copie expirée.');return;}
   $('ovTeam').textContent=s.club_name+' · '+s.team_name;
   $('ovDates').textContent='Du '+s.from_date+' au '+s.to_date+' · Copie du '+fmt(s.created_at)+' · Expire le '+fmt(s.expires_at);
   list('ovSessions',s.sessions,x=>row(x.date,x.time,x.title,x.location),'Aucune séance dans la période téléchargée.');
   list('ovMatches',s.matches,x=>row(x.date,null,'Match contre '+x.opponent,x.venue),'Aucune rencontre à venir dans la période téléchargée.');
   $('ovLocked').hidden=true;$('ovUnlocked').hidden=false;$('ovRefreshStatus').textContent=message||'Copie locale déverrouillée · lecture seule.';setNetwork();lastUse=Date.now();
 }
 function apiError(code){const err=Error(code===401?'Session expirée : reconnecte-toi à Coach TOUG Pro.':code===403?'Accès à cette équipe refusé.':'Serveur indisponible. La copie existante est conservée.');err.status=code;return err;}
 async function request(path,token,body){
   if(location.hostname!==PROD)throw apiError(503);
   const opt={headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'},cache:'no-store',...(typeof AbortSignal.timeout==='function'?{signal:AbortSignal.timeout(12000)}:{})};
   if(body!==undefined){opt.method='POST';opt.body=JSON.stringify(body);}
   const r=await fetch(API+path,opt);
   if(!r.ok){let status=r.status;try{const j=await r.json();if(j.code==='42501')status=403;}catch{}throw apiError(status);}
   return r.json();
 }
 function readSession(){try{const s=JSON.parse(localStorage.getItem('coachpro_session')||'null');return typeof s?.access_token==='string'&&s.access_token.length<12000?s.access_token:null;}catch{return null;}}
 async function refresh(){
   if(!opened||busy||!network())return;
   const g=generation,a=opened,e=env;busy=true;setNetwork();$('ovRefreshStatus').textContent='Vérification des droits et actualisation en lecture seule…';
   try{
     const token=readSession();if(!token)throw apiError(401);
     const u=await request('/auth/v1/user',token);if(g!==generation)return;
     if(u?.id!==a.snapshot.owner)throw apiError(403);
     const snap=C.validate(await request('/rest/v1/rpc/coachpro_offline_schedule',token,{p_club_id:a.snapshot.club,p_team_id:a.snapshot.team,p_day:C.localDay()}));
     if(g!==generation)return;
     if(!C.same(a.snapshot,snap))throw apiError(403);
     const next=await C.reseal(snap,e,a.key);if(g!==generation)return;
     const current=C.read();if(!current||JSON.stringify(current)!==JSON.stringify(e)){lock('La copie a changé sur cet appareil. Déverrouille-la à nouveau.');return;}
     C.write(next);env=next;opened={snapshot:snap,key:a.key};render('Copie actualisée depuis le serveur. Aucune donnée envoyée.');
   }catch(err){
     if(g!==generation)return;
     if(err.status===403){const current=C.read();if(current&&JSON.stringify(current)===JSON.stringify(e))C.clear();lock('Accès retiré ou compte différent. La copie de cet appareil a été retirée. Aucune donnée du club n’a été supprimée.');}
     else if(err.status===401){lock('Reconnecte-toi à Coach TOUG Pro pour vérifier tes droits et actualiser la copie.');}
     else $('ovRefreshStatus').textContent='Actualisation impossible. La dernière copie autorisée est conservée jusqu’à son expiration.';
   }finally{if(g===generation){busy=false;setNetwork();}}
 }
 $('ovForm').addEventListener('submit',async e=>{
   e.preventDefault();if(busy||!C)return;const copy=C.read();if(!copy)return;
   const pass=$('ovPassword').value;$('ovPassword').value='';const g=++generation;busy=true;lockedInfo();$('ovError').hidden=true;
   try{
     const result=await C.unlock(copy,pass);if(g!==generation)return;const current=C.read();
     if(!current||JSON.stringify(current)!==JSON.stringify(copy))throw Error('La copie a changé. Réessaie.');
     opened=result;env=copy;
     // Offline unlock is local read-only. Online access revalidates the stored account before showing any data.
     if(network()){
       $('ovLocked').hidden=true;$('ovUnlocked').hidden=false;$('ovRefreshStatus').textContent='Vérification de la session…';busy=false;await refresh();
       if(g===generation&&opened&&$('ovTeam').textContent==='')render($('ovRefreshStatus').textContent);
     }else render('Copie locale hors connexion · droits non vérifiables sans réseau.');
   }catch(err){if(g===generation)lock(err.message||'Impossible de déverrouiller la copie.');}
   finally{if(g===generation){busy=false;lockedInfo();setNetwork();}}
 });
 $('ovRefresh').addEventListener('click',()=>void refresh());$('ovLock').addEventListener('click',()=>lock());
 $('ovDelete').addEventListener('click',()=>{if(confirm('Retirer uniquement la copie hors connexion de cet appareil ? Les données Supabase ne seront pas modifiées.')){C?.clear();lock('Copie locale retirée.');}});
 window.addEventListener('online',()=>{setNetwork();if(opened)void refresh();});
 window.addEventListener('offline',setNetwork);
 window.addEventListener('storage',e=>{if(e.key===C?.KEY){lock('La copie a été modifiée ou retirée dans une autre fenêtre.');}else if(e.key==='coachpro_session'&&(opened||busy))lock('La session a changé. Déverrouille à nouveau après vérification.');});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else{if(opened&&hiddenAt&&Date.now()-hiddenAt>60000)lock('Copie verrouillée après passage en arrière-plan.');hiddenAt=0;}});
 window.addEventListener('pagehide',()=>lock());
 for(const n of ['pointerdown','keydown'])document.addEventListener(n,()=>{lastUse=Date.now();},{passive:true});
 setInterval(()=>{if(opened&&(opened.snapshot.expires_at<=Date.now()||Date.now()-lastUse>600000))lock('Copie expirée ou verrouillée après inactivité.');},15000);
 lock();
})();
