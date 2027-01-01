const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');

const catalog=fs.readFileSync('coachpro-i18n.js','utf8');
const localization=catalog.slice(catalog.indexOf('  const rows'),catalog.indexOf('  // Capture the built-in markup'));
const html=fs.readFileSync('index.html','utf8');
const source=html.slice(html.indexOf('function rapUnMatch('),html.indexOf('/* Bouton « PDF de ce match »'));

for(const lang of ['ar','en','fr'])test('detailed match report preserves the score, licence, names and source data in '+lang,()=>{
  const db={
    joueurs:[{id:'p',nom:'Test <joueuse> {1}',num:8,license_number:'003320'},{id:'q',nom:'Non sélectionnées'}],
    matchs:[{id:'m',adv:'FSS',date:'2027-01-01',lieu:'Domicile',comp:'Championat',nous:7,eux:3,
      stats:{p:{min:12,tirs2r:2,tirs2t:3,tirs3r:1,tirs3t:2,lfr:0,lft:0}}}]
  };
  const before=JSON.stringify(db);
  const c=vm.createContext({
    db,localStorage:{getItem:()=>lang},performanceRenseignee:()=>true, num:n=>Number(n)||0,
    reportResult:()=>'Victoire',reportScore:()=>'7 – 3',pts:()=>7,nb:n=>String(n),
    pct:(a,b)=>Math.round(1000*a/b)/10,esc:s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),
    fr:()=> 'ven. 01 janv.',frLong:()=> 'vendredi 1 janvier 2027',
    kpiHTML:JSON.stringify,tabHTML:(heads,rows)=>rows.flat().join("\n"),selectionDuMatch:()=>({convoquees:['p']}),
    imprimer:(title,body)=>{c.title=title;c.body=body;}
  });
  vm.runInContext(localization+'\nthis.CoachProLocale={format,reportLabel,reportDate,message};\n'+source,c);
  c.rapUnMatch('m');
  assert.match(c.title,/FSS/);assert.match(c.body,/7 – 3/);assert.match(c.body,/003320/);
  assert.match(c.body,/Test &lt;joueuse&gt; \{1\}/);assert.match(c.body,/Non sélectionnées/);
  assert.match(c.body,/<bdi dir="ltr"><b>7 – 3<\/b>/);
  assert.doesNotMatch(c.body,/&lt;span class|\{7 (?:points|نقطة)|\{1 (?:player|من)/);
  assert.equal(JSON.stringify(db),before);
  assert.match(c.body,lang==='ar'?/إجمالي الفريق/:lang==='en'?/Team totals/:/Totaux de l'équipe/);
  assert.match(c.CoachProLocale.message('Score recalculé et enregistré : 7 – 3'),/7 – 3$/);
});
