const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
test('match report preserves historical selected players and licenses, unknown attendance is not zero, archived nonselected excluded',()=>{
 let result;
 const db={joueurs:[{id:'a',nom:'Sélectionnée historique',actif:false,license_number:'00123',num:1},{id:'b',nom:'Active',license_number:'00456',num:2},{id:'c',nom:'Archive exclue',actif:false,license_number:'00789',num:3}]};
 const c=vm.createContext({db,matchActif:()=>({adv:'Test',date:'2026-12-30'}),selectionDuMatch:()=>({convoquees:['a'],motifs:{}}),apercuJoueuse:id=>({taux:id==='a'?null:0,matchs:0}),NB_CONVOQUES:12,esc:x=>String(x),fr:x=>x,frLong:x=>x,imprimer:(title,body)=>result=body});
 vm.runInContext(part('function kpiHTML','/* ---------------- 1. RAPPORT GÉNÉRAL')+part('function pdfFeuilleDeMatch','/* ========================================================='),c);c.pdfFeuilleDeMatch();
 assert(result.includes('00123'));assert(result.includes('00456'));assert(!result.includes('00789'));assert(!result.includes('Présentes non convoquées'));assert(result.includes('class="num">—</span>'));assert(result.includes('class="num">0 %</span>'));assert(result.includes('reste à confirmer séparément'));
});
test('player view guard preserves permitted inputs and tactical read-only access',()=>{
 const make=id=>({id:'view-'+id,active:true,classList:{remove(){this.active=false},contains(){return this.active!==false}}});
 let views=[make('tactique'),make('effectif')],redirects=[];
 const c=vm.createContext({document:{querySelectorAll:()=>views},estJoueuse:()=>true,show:x=>redirects.push(x)});
 vm.runInContext(part('function joueuseVueAutorisee','/* Une joueuse ne voit jamais')+part('function garderPerimetreJoueuse','/* Le classement du championnat'),c);
 assert(c.joueuseVueAutorisee('moi'));assert(c.joueuseVueAutorisee('tactique'));assert(!c.joueuseVueAutorisee('effectif'));c.garderPerimetreJoueuse();assert(!views[1].classList.contains('active'));assert.equal(redirects.length,0);assert(!html.includes('function verrouillerPourJoueuse'));
});
test('print format has A4 orientation, repeat table headings and avoids breaking rows; content escaped via existing helper',()=>{
 const nodes={apercuTitre:{},apercuCorps:{},apercu:{classList:{remove(){}}}};
 const c=vm.createContext({db:{club:'Club & Test',saison:'26/27'},document:{getElementById:id=>nodes[id]},esc:x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;'),frLong:x=>x,todayISO:()=> '2026-12-30',toast(){},apercuPaysage:false});
 vm.runInContext(part('function reportClubName','function kpiHTML'),c);c.imprimer('Test <PDF>','<table></table>',true);assert(nodes.apercuCorps.innerHTML.includes('A4 landscape'));assert(nodes.apercuCorps.innerHTML.includes('table-header-group'));assert(nodes.apercuCorps.innerHTML.includes('tr{break-inside:avoid'));assert(nodes.apercuCorps.innerHTML.includes('Club &amp; Test'));assert(nodes.apercuCorps.innerHTML.includes('Test &lt;PDF>'));c.imprimer('test','',false);assert(nodes.apercuCorps.innerHTML.includes('A4 portrait'));
});
test('calendar counts only unambiguous results, separates forfeits and unknown scores',()=>{
 const rows=[{statut:'Jouée',nous:0,eux:0},{statut:'Jouée',nous:40,eux:40},{statut:'Jouée',nous:60,eux:40},{statut:'Perdue',nous:70,eux:60},{statut:'Remportée',nous:0,eux:0},{statut:'Forfait',nous:0,eux:0},{statut:'Non jouée',nous:60,eux:50},{statut:'Jouée',nous:40,eux:60}];
 const c=vm.createContext({calDuSaison:()=>rows,num:x=>Number(x)||0});vm.runInContext(part('function calScore','/* --- rendu principal --- */'),c);
 const s=c.calStats();assert.equal(s.j,4);assert.equal(s.g,2);assert.equal(s.p,1);assert.equal(s.forfaits,1);assert.equal(s.scoreN,2);assert.equal(s.pts,5);assert.equal(s.pf,100);assert.equal(s.pc,100);
});
test('report identity, height, and score only use known data',()=>{
 const c=vm.createContext({num:x=>Number(x)||0});vm.runInContext(part('function reportClubName','function imprimer'),c);
 assert.equal(c.reportClubName({clubName:'USMA',teamName:'Senior Dames'},'Mon club'),'USMA — Senior Dames');
 assert.equal(c.reportHeight([{taille:0},{taille:'180'},{taille:''},{taille:'160'}]),'170 cm (2/4)');
 assert.equal(c.reportHeight([{taille:0}]),'—');assert.equal(c.reportResult({nous:0,eux:0}),'À jouer');assert.equal(c.reportResult({nous:30,eux:30}),'À confirmer');assert.equal(c.reportScore({nous:0,eux:0}),'—');
});
test('batch reports are sequential, missing reports are unprintable, scope changes clear preview and iframe',()=>{
 const nodes={};let removed=0;
 for(const id of ['apercuBatchCount','apercuPrev','apercuNext','apercuImprimer','apercuFermer','apercuTitre','apercuCorps','apercu'])nodes[id]={innerHTML:'',classList:{toggle(){},add(){},remove(){}},addEventListener(){}};
 const c=vm.createContext({$:s=>nodes[s.slice(1)],document:{getElementById:id=>id==='iframeImpression'?{remove(){removed++}}:nodes[id]},maSession:{user:{id:'a'}},authGeneration:1,CLUB_ID:'usma',TEAM_ID:'team',toast(){}});
 vm.runInContext(part('let apercuPaysage = false','document.getElementById(\'apercuImprimer\').addEventListener'),c);
 const gen=label=>()=>{c.reportMarkPreview();nodes.apercuCorps.innerHTML=label;};
 c.reportStartBatch([gen('A'),()=>{},gen('C')]);assert.equal(nodes.apercuCorps.innerHTML,'A');assert.equal(nodes.apercuBatchCount.textContent,'1 / 3');
 c.reportBatchShow(1);assert(nodes.apercuImprimer.disabled);c.reportBatchShow(2);assert.equal(nodes.apercuCorps.innerHTML,'C');assert(!nodes.apercuImprimer.disabled);
 c.reportBatchShow(0);assert.equal(nodes.apercuCorps.innerHTML,'A');c.CLUB_ID='mca';c.reportBatchShow(1);assert.equal(nodes.apercuCorps.innerHTML,'');assert(nodes.apercuImprimer.disabled);assert.equal(removed,1);
});
test('match report picklist retains stable selection and excludes archived matches through the shared list',()=>{
 const mk=()=>({value:'',options:[],set innerHTML(v){this.options=[];this.value='';},appendChild(o){this.options.push(o);}});
 const nodes={rapMatchChoix:mk(),rapJoueuseChoix:mk(),rapMatchGo:{},rapInfo:{}};nodes.rapMatchChoix.value='a';
 const c=vm.createContext({db:{joueurs:[],matchs:[{id:'a'},{id:'archive'}],presences:[],planning:[]},$:s=>nodes[s.slice(1)],document:{getElementById:id=>nodes[id],createElement:()=>({})},matchsUniques:()=>[{id:'a',date:'2026-12-30',adv:'Opposition',nous:72,eux:32}],fr:x=>x,num:x=>Number(x)||0});
 vm.runInContext(part('function reportResult','function imprimer')+part('function renderRapports()', "$('#view-rapports').addEventListener"),c);c.renderRapports();
 assert.equal(nodes.rapMatchChoix.value,'a');assert.equal(nodes.rapMatchChoix.options.length,1);assert.match(nodes.rapMatchChoix.options[0].textContent,/72 – 32/);assert.equal(nodes.rapMatchGo.disabled,false);
});
test('per-match table separates 2 and 3 point totals, counts explicit NPJ and avoids undefined',()=>{
 const s={statut:'J',tirs2r:2,tirs2t:3,tirs3r:1,tirs3t:2},m={id:'m',date:'2026-12-30',adv:'Test',nous:7,eux:0,stats:{a:s,b:{statut:'NJ'}}};
 let result;const c=vm.createContext({db:{joueurs:[{id:'a',nom:'A'},{id:'b',nom:'B'}],matchs:[m]},matchsUniques:()=>[m],num:x=>Number(x)||0,pts:()=>7,esc:x=>String(x??''),fr:x=>x,frLong:x=>x,pctTxt:(r,t)=>t?r+'/'+t:'—',performanceRenseignee:s=>s.statut==='J',aggStats:()=>({a:{mj:0},b:{mj:0}}),moy:()=>0,imprimer:(t,h)=>result=h});
 vm.runInContext(part('function reportResult','function imprimer')+part('function tabHTML','/* ---------------- 1. RAPPORT GÉNÉRAL')+part('function rapParMatch','/* ---------------- 5. PLANNING'),c);c.rapParMatch();
 assert(!result.includes('undefined'));const rows=[...result.matchAll(/<tr(?: class="tot")?>(.*?)<\/tr>/g)].map(m=>m[1]);const total=rows.find(r=>r.includes('TOTAL ÉQUIPE'));assert.match(total,/2\/3<\/span><\/td><td><span class="num">1\/2/);assert.equal((rows.find(r=>r.includes('NPJ')).match(/<td>/g)||[]).length,14);
});
