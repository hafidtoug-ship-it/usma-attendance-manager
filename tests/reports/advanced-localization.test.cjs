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
