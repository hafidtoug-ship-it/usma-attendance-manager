const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('coachpro-i18n.js','utf8');
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
test('application inline scripts compile',()=>{
 for(const [,script] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(script);
});
for(const lang of ['fr','en','ar'])test('advanced reports render and preserve their input in '+lang,()=>{
 const date='2027-01-01',note='Note originale {0} <A>',v={f:67,a:49,time:600,total:600,known:1};
 const ctx=vm.createContext({
 localStorage:{getItem:()=>lang},db:{club:'USMA'},fr:x=>x,frLong:x=>x,ldToday:()=>date,paToday:()=>date,
 paMapRows:()=>({total:{made:7,attempted:9}}),paCompareRows:()=>({rows:[]}),paTrend:()=>({rows:[],key:'points'}),paHistoryRows:()=>[],paKpiRows:()=>[],paMapNote:()=>'',paMapCompareText:()=>'',PA_METRICS:{points:'Points'},PA_PDF_TITLE:'Performance',
 ldPeriod:()=>({label:'Semaine',end:date}),ldHistoryRows:()=>({a:{days:[],ambiguous:[]},raw:[],rec:[{date,fatigue:3,sleep:4,recovery:4,note}]}),ldKpiRows:()=>[],ldFmt:v=>String(v),LD_TITLE:'Charge',
 ecKey:x=>x,ecStats:()=>({team:v,rows:[],groups:[],players:[]}),ecSourceStatus:()=> 'current',ecFmt:v=>v??'—',ecDiff:v=>v??'—',ecOfficial:()=>'',rtClock:v=>String(v),EC_TITLE:'Efficacité',
 lmClean:x=>x,lmStats:()=>({score:v,total:600,qrows:[],players:[]}),lmMatch:()=>null,LM_TITLE:'Journal'
 });
 const code=cut(js,'  const rows','  // Capture the built-in markup')+'\nthis.CoachProLocale={language,format,reportLabel,reportDate};\n'+cut(html,'function reportCopy(','function briefReport(')+
 [['paReport','paPreview'],['ldReport','ldPreview'],['ecReport','ecPreview'],['lmReport','lmPreview']].map(([a,b])=>cut(html,'function '+a+'(','function '+b+'(')).join('');
 vm.runInContext(code,ctx);
 const data={players:[{id:'p',full_name:'N. Joueur'}],matches:[]},record={date,opponent:'FSS',source:{updatedAt:date},history:[]},s={working:{date,opponent:'FSS',periods:[],finished:true}};
 const before=JSON.stringify([data,record,s]);
 const results=[ctx.paReport({data,player:'p'}),ctx.ldReport({data,player:'p'}),ctx.ecReport({match:'m',records:new Map([['m',{workspace_data:record}]])}),ctx.lmReport(s)];
 const body=r=>r.sections.flatMap(sec=>sec.lines).join('\n');
 assert.ok(body(results[1]).includes(note));assert.ok(body(results[2]).includes('67 – 49'));assert.ok(body(results[3]).includes('67 – 49'));
 assert.match(body(results[0]),lang==='en'?/shots charted/:lang==='ar'?/تصويبة محددة الموقع/:/tirs localisés/);
 assert.match(body(results[3]),lang==='en'?/Log score/:lang==='ar'?/نتيجة السجل/:/Score du journal/);
 assert.equal(JSON.stringify([data,record,s]),before);
});

for (const lang of ['en','ar']) test('season and postgame summary localization preserves scores and league targets in '+lang,()=>{
 const c=vm.createContext({
   localStorage:{getItem:()=>lang},db:{club:'USMA',saison:'2026/2027'},ldToday:()=> '2027-01-01',
   rtMatchSnap:m=>({date:m.date,opponent:m.opponent}),briefMatchScore:()=>({nous:67,eux:49}),
   pmScoreText:s=>s.f+' – '+s.a,ecDiff:n=>String(n),PM_TITLE:'Postgame'
 });
 vm.runInContext(cut(js,'  const rows','  // Capture the built-in markup')+'\nthis.CoachProLocale={language,format,reportLabel,reportDate};\n'+
   cut(html,'function reportCopy(','function briefReport(')+cut(html,'function cpScenario(','const CP_TITLE')+
   html.split('\n').find(line=>line.startsWith('function pmReadState('))+'\n'+
   cut(html,'function pmBuild(','function pmLines('),c);
 const official={date:'2027-01-01',opponent:'FSS'},missing={row:null,state:'missing'};
 const after=c.pmBuild(official,{live:missing,rot:missing,eff:missing,brief:missing},null);
 assert.deepEqual([after.score.f,after.score.a],[67,49]);
 assert.ok(after.sections[0].lines.some(x=>x.includes('67 – 49')));
 assert.match(after.sections[0].lines[1],lang==='ar'?/النتيجة المرجعية/:/Reference score/);
 const scenario=c.cpScenario({teams:new Set(['USMA','FSS']),fixtures:[]},{j:1,pts:2},4,9);
 assert.deepEqual([scenario.remaining,scenario.max,scenario.win],[5,12,2]);
 assert.match(scenario.text,lang==='ar'?/لبلوغ/:/To reach/);
 assert.match(c.CoachProLocale.format('Résultats et présences arrêtés au {0} ; effectif et objectifs : état actuel.',['2027-01-01']),lang==='ar'?/الحضور حتى/:/attendance through/);
});

test('league diagnostics retain the fixture name and translate the zero-score warning independently of ranking',()=>{
 const c=vm.createContext({localStorage:{getItem:()=>'ar'},
   equipeNormalisee:x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(),planProDateOk:()=>true});
 vm.runInContext(cut(js,'  const rows','  // Capture the built-in markup')+
   '\nthis.CoachProLocale={reportLabel};\n'+cut(html,'function cpIdentity(','function cpRank('),c);
 const raw={championnat:[{j:14,a:"USA’B",b:'RCB',sa:0,sb:0,statut:'Jouée'}]};
 const before=JSON.stringify(raw),model=c.cpCollect(raw,c.cpIdentity({clubName:'USMA'}));
 assert.equal(model.blocked,0);assert.equal(model.fixtures[0].played,false);
 const [warning]=model.checkParts;
 assert.match(warning.label,/USA’B.*RCB/);
 assert.match(c.CoachProLocale.reportLabel(warning.message),/لم تُمنح نقاط/);
 assert.equal(JSON.stringify(raw),before);
});

for(const lang of ['ar','en'])test('translated season lines retain counters and names in '+lang,()=>{
 const c=vm.createContext({localStorage:{getItem:()=>lang}});
 vm.runInContext(cut(js,'  const rows','  // Capture the built-in markup')+
   '\nthis.renderSummary=format;\n',c);
 const v=c.renderSummary('Effectif actif actuel : {0} présences (dont {1} retards) sur {2} statuts renseignés · {3} · couverture {4}.',[42,3,47,'89 %','100 %']);
 assert.match(v,lang==='ar'?/الحضور|حالة حضور/:/Current active roster/);
 for(const figure of ['42','3','47','89 %','100 %'])assert.ok(v.includes(figure));
 const warning=c.renderSummary('Scores différents entre calendrier et feuille officielle : {0}.',['USMA / FSS']);
 assert.ok(warning.includes('USMA / FSS'));
 assert.match(warning,lang==='ar'?/نتائج التقويم/:/Schedule and official/);
});
