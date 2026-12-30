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
 vm.runInContext(part('function imprimer','function kpiHTML'),c);c.imprimer('Test <PDF>','<table></table>',true);assert(nodes.apercuCorps.innerHTML.includes('A4 landscape'));assert(nodes.apercuCorps.innerHTML.includes('table-header-group'));assert(nodes.apercuCorps.innerHTML.includes('tr{break-inside:avoid'));assert(nodes.apercuCorps.innerHTML.includes('Club &amp; Test'));assert(nodes.apercuCorps.innerHTML.includes('Test &lt;PDF>'));c.imprimer('test','',false);assert(nodes.apercuCorps.innerHTML.includes('A4 portrait'));
});
test('calendar counts only unambiguous results, separates forfeits and unknown scores',()=>{
 const rows=[{statut:'Jouée',nous:0,eux:0},{statut:'Jouée',nous:40,eux:40},{statut:'Jouée',nous:60,eux:40},{statut:'Perdue',nous:70,eux:60},{statut:'Remportée',nous:0,eux:0},{statut:'Forfait',nous:0,eux:0},{statut:'Non jouée',nous:60,eux:50},{statut:'Jouée',nous:40,eux:60}];
 const c=vm.createContext({calDuSaison:()=>rows,num:x=>Number(x)||0});vm.runInContext(part('function calScore','/* --- rendu principal --- */'),c);
 const s=c.calStats();assert.equal(s.j,4);assert.equal(s.g,2);assert.equal(s.p,1);assert.equal(s.forfaits,1);assert.equal(s.scoreN,2);assert.equal(s.pts,5);assert.equal(s.pf,100);assert.equal(s.pc,100);
});
