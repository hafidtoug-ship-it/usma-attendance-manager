const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');

const html=fs.readFileSync('index.html','utf8');
const js=fs.readFileSync('coachpro-i18n.js','utf8');
const cut=(script,start,end)=>{
  const a=script.indexOf(start),b=script.indexOf(end,a+start.length);
  assert.ok(a>=0&&b>a);
  return script.slice(a,b);
};
const date='2027-01-01';
const notes='Points forts {0}\nنص المدرب <tel quel>';
const name='Prénom <Nom>';
const text=(report)=>report.sections.flatMap(section=>section.lines).join('\n');
function setup(lang){
  const context=vm.createContext({
    db:{club:'USMA',saison:'2026/2027'},localStorage:{getItem:()=>lang},todayISO:()=>date,
    fr:v=>v,frLong:v=>v,ldToday:()=>date,vaToday:()=>date,vaFmt:v=>'0:'+String(v).padStart(2,'0'),
    VA_LABELS:{scout:'Scouting'},
    briefOption:()=>({event:{date,adv:'FSS'}}),briefLinked:()=>null,
    briefActual:()=>({nous:67,eux:49,source:'Calendrier · résultat enregistré',warning:'',quarters:[]}),
    briefCompare:()=>({text:'Atteint'}),briefValue:()=>16,BRIEF_RESULTS:{'':'Non évalué'},BRIEF_METRICS:{},
    scoutHistory:()=>[],scoutOwnMetrics:()=>({n:0,wins:0,losses:0,draws:0,ourAvg:null,oppAvg:null}),
    scoutObservedMetrics:()=>Object.fromEntries(['pointsFor','pointsAgainst','turnovers','offRebounds','assists'].map(k=>[k,{n:0,avg:null}]).concat([['three',{n:0,pct:null}],['n',0]])),
    scoutNext:()=>({date}),SCOUT_FIELDS:{strengths:1},SCOUT_LABELS:{strengths:'Points forts'},
    RT_TITLE:'Bilan des rotations et du temps de jeu',rtKey:id=>id,
    rtSummaryRows:()=>({a:{total:600,expected:600},b:{total:480,expected:600,subs:1},rows:[{id:'a',plan:600,actual:480,delta:-120}]}),
    rtGroupsRows:()=>[],rtStatusPhase:()=> 'Partiel',rtPeriodName:()=> 'Q1',
    rtDuration:()=>600,rtName:(_,id)=>id==='a'?name:'Remplaçante',rtClock:v=>String(v),rtDiff:v=>String(v)
  });
  vm.runInContext(
    cut(js,'  const rows','  // Capture the built-in markup')+'\nthis.CoachProLocale={language,format,reportLabel,reportDate,message};\n'+
    cut(html,'function reportCopy(','function briefPrint(')+
    cut(html,'function scoutReport(','function scoutPrint(')+
    cut(html,'function vaReport(','function vaPrint(')+cut(html,'function rtReport(','function rtPreview('),context
  );
  return context;
}
for(const lang of ['en','ar'])test(lang+' specialized documents translate captions without translating user content',()=>{
  const c=setup(lang);
  const period={count:1,periods:[{q:1,until:480,start:['a'],events:[{at:120,out:'a',in:'b'}]}]};
  const brief={working:{pre:{strengths:notes,targetFor:65,targetAgainst:50},rotations:[{name,minutes:16,role:notes,result:'',starter:true}],post:{collectiveResult:'',review:notes}}};
  const scout={data:{day:date},working:{opponent:'FSS',fields:{strengths:notes},notes:[{title:'Points forts',date,text:notes}],systems:[],observations:[]}};
  const video={working:{title:'Points forts',date,opponent:'FSS',purpose:notes,source:{kind:'local',name:'Mon <fichier>.mp4'},clips:[{start:4,end:8,title:'Observation',category:'Défense',observation:notes,action:'',refs:{}}]}};
  const rotations={match:'m',rows:new Map([['m',{workspace_data:{date,opponent:'FSS',plan:period,actual:period,notes}}]])};
  const input=JSON.stringify([brief,scout,video,[...rotations.rows]]);
  const bodies=[c.briefReport(brief),c.scoutReport(scout),c.vaReport(video),c.rtReport(rotations)].map(text);
  const expected=lang==='ar'?[/النقاط المسجّلة: الهدف/,/المباراة المقبلة/,/الملف المحلي المشار إليه/,/وقت اللعب الفعلي للفريق/]
    :[/Points scored: target/,/Next game/,/Referenced local file/,/Actual team minutes/];
  bodies.forEach((body,i)=>{assert.match(body,expected[i]);assert.ok(body.includes(notes));assert.doesNotMatch(body,/\{\d+\}.*(?:target|الهدف)/);});
  assert.ok(bodies[0].includes('67 – 49'));assert.ok(bodies[0].includes(name));assert.ok(bodies[3].includes(name));
  assert.ok(bodies[2].includes('Mon <fichier>.mp4'));
  assert.equal(JSON.stringify([brief,scout,video,[...rotations.rows]]),input);
});

test('localized known server errors retain the fallback for unknown details',()=>{
  const {message}=setup('en').CoachProLocale;
  assert.match(message('Connexion impossible : Invalid login credentials'),/Check your email address and password/);
  assert.match(message('new row violates row-level security policy for table "players"','ar'),/لا يملك حسابك صلاحية/);
  assert.equal(message('server diagnostic 991'), 'server diagnostic 991');
  assert.equal(message('JWT expired','fr'),'JWT expired');
});

test('staff and communications reports preserve authored titles and notes in Arabic PDFs',()=>{
  const c=setup('ar'), drawn=[];
  const row={entry_id:'x',title:'Mission',kind:'mission',status:'active',domain:'physique',priority:'normal',
    revision:2,assignee:name,due_date:date,details:notes,outcome:''};
  const post={title:'Annonce',body:notes,kind:'annonce',audience:'staff',created_at:'2027-01-01T12:00:00Z'};
  Object.assign(c,{
    $:()=>({value:''}),sfFiltered:()=>[row],
    sfSummary:()=>({roles:0,missions:1,late:0,meetings:0,decisions:0}),
    SF_KIND:{mission:'Mission'},SF_STATUS:{active:'Active'},SF_DOMAIN:{physique:'Préparation physique'},
    SF_PRIORITY:{normal:'Normale'},SF_TITLE:'Coordination du staff technique',
    cmFiltered:()=>[post],cmStats:()=>({read:1}),CM_KIND:{annonce:'Annonce'},CM_AUDIENCE:{staff:'Staff privé'},
    document:{createElement:()=>({
      getContext:()=>({scale(){},fillRect(){},measureText:v=>({width:v.length*4}),fillText:v=>drawn.push(v)}),
      toDataURL:()=> 'data:image/jpeg;base64,YQ=='
    })},atob,planPerfPdfBlob:images=>images
  });
  vm.runInContext(cut(html,'function sfReport(','function sfPreview(')+cut(html,'function cmReport(','function cmDownload(')+
    cut(html,'function rtPdfBlob(','function rtDownload('),c);
  const staff=c.sfReport({team:'USMA',club:'USMA',model:{latest:[row]},rows:[row]});
  const comm=c.cmReport({team:'USMA',club:'USMA'});
  assert.match(text(staff),/المهام المفتوحة/);assert.ok(text(staff).includes(notes));assert.ok(text(staff).includes(name));
  assert.match(text(comm),/تاريخ النشر/);assert.ok(text(comm).includes(notes));
  assert.equal(c.rtPdfBlob(comm).length,1);
  assert.ok(drawn.includes('Annonce'));assert.ok(drawn.includes('تقرير التواصل الداخلي'));
});
