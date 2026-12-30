const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const html=fs.readFileSync(require('path').join(__dirname,'../../index.html'),'utf8'),start=html.indexOf('const NT_CATEGORIES='),end=html.indexOf('/* Offline copy:',start);
assert(start>0&&end>start);
const elements=new Map(),storage=new Map(),events=new Map();let sub=null,registered=false,test=false,localAlert=0,registerCalls=0,disableCalls=0,subscriptionCalls=0,recordedScope,failConfig=false,iOS=false,standalone=false;const uid=randomUUID(),club=randomUUID(),team=randomUUID(),otherUid=randomUUID();
function el(id){if(!elements.has(id)){let cl=new Set();elements.set(id,{value:'',textContent:'',innerHTML:'',hidden:false,disabled:false,classList:{add:x=>cl.add(x),remove:x=>cl.delete(x),contains:x=>cl.has(x),toggle:(x,v)=>v?cl.add(x):cl.delete(x)},setAttribute(){},addEventListener(){}})}return elements.get(id);}
const makeSub=()=>({endpoint:'https://fcm.googleapis.com/wp/fixture',getKey:k=>new Uint8Array(k==='p256dh'?65:16).buffer,unsubscribe:async()=>{sub=null;return true}});
const registration={active:{},pushManager:{getSubscription:async()=>sub,subscribe:async opts=>{assert.equal(opts.userVisibleOnly,true);assert.equal(opts.applicationServerKey.length,65);subscriptionCalls++;sub=makeSub();return sub;}},showNotification:async()=>{localAlert++}};
const c={console,URL,Date,Intl,Set,Map,AbortSignal,Uint8Array,atob,btoa,$:el,esc:x=>String(x),confirm:()=>true,toast:()=>{},show:()=>{},setInterval:()=>1,maSession:{user:{id:uid}},CLUB_ID:club,TEAM_ID:team,profil:{role:'coach'},estConnecte:()=>!!c.maSession,estJoueuse:()=>false,estResponsableEquipe:()=>false,ldUuid:x=>/^[0-9a-f-]{36}$/.test(x||''),ldToday:()=> '2026-12-29',authHeaders:()=>({}),location:{protocol:'https:',href:'https://hafidtougbasket.vercel.app/'},history:{replaceState(){},state:null},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Notification:{permission:'granted',requestPermission:async()=> 'granted'},navigator:{get userAgent(){return iOS?'iPhone':'Android'},get standalone(){return standalone},serviceWorker:{getRegistration:async()=>registration,addEventListener(){}}},window:{PushManager:function(){},matchMedia:()=>({matches:standalone}),addEventListener:(n,f)=>events.set(n,f)},document:{addEventListener(){},visibilityState:'visible'},
 sbAuth:async(path,opt)=>{
  const raw=JSON.parse(opt.body||'{}');
  if(path.includes('coachpro_notifications'))return [{notice_key:'session:one',category:'planning',title:'Séance',detail:'Demain',due:'2026-12-30',priority:true,destination:'planning',is_read:false}];
  if(path.includes('coachpro_push_config')){if(failConfig)throw Error('Network');return {ready:true,scheduler_ok:true,public_key:'A'.repeat(87)};}
  if(path.includes('coachpro_push_device')){
   assert.equal(raw.p_club,club);assert.equal(raw.p_team,team);assert.equal(raw.p_endpoint,'https://fcm.googleapis.com/wp/fixture');
   if(raw.p_action==='status')return {active:registered&&recordedScope===c.maSession.user.id,state:test?'test_pending':'active'};
   if(raw.p_action==='register'){assert.equal(raw.p_p256dh.length,87);assert.equal(raw.p_auth.length,22);registerCalls++;registered=true;recordedScope=c.maSession.user.id;return {active:true,state:'active'};}
   if(raw.p_action==='test'){test=true;return {active:true,state:'test_pending'};}
   if(raw.p_action==='disable'){disableCalls++;registered=false;return {active:false,state:'inactive'};}
  }
  throw Error(path);
 }};
vm.createContext(c);vm.runInContext(html.slice(start,end),c);const run=x=>vm.runInContext(x,c);
const settle=()=>new Promise(r=>setImmediate(r));
(async()=>{
 await run('ntRefresh()');await settle();assert.equal(registerCalls,0);assert.equal(subscriptionCalls,0);assert.equal(el('#ntPushEnable').disabled,false);
 await run('ntPushEnable()');assert.equal(registerCalls,1);assert.equal(subscriptionCalls,1);assert(el('#ntPushStatus').textContent.includes('activées'));
 await run('ntPushTest()');assert(test);assert(el('#ntPushStatus').textContent.includes('Test demandé'));
 await run('ntRefresh()');await settle();assert.equal(registerCalls,1);assert.equal(subscriptionCalls,1);assert.equal(localAlert,0);
 await run('ntPushDisable()');assert.equal(disableCalls,1);assert.equal(sub,null);
 iOS=true;standalone=false;run('ntClear()');await run('ntRefresh()');await settle();assert(el('#ntPushEnable').disabled);assert(el('#ntPushStatus').textContent.includes('écran d’accueil'));
 standalone=true;await run('ntRefresh()');await settle();assert(!el('#ntPushEnable').disabled);await run('ntPushEnable()');assert.equal(registerCalls,2);
 c.maSession.user.id=otherUid;run('ntClear()');await run('ntRefresh()');await settle();assert.equal(sub,null);assert.equal(registerCalls,2);
 failConfig=true;await run('ntRefresh()');await settle();assert(el('#ntPushEnable').disabled);assert(el('#ntPushStatus').textContent.includes('pas confirmé'));
 failConfig=false;await run('ntRefresh()');await settle();await run('ntPushEnable()');assert.equal(registerCalls,3);run('ntPushSignOut()');c.maSession.user.id=uid;run('ntClear()');await run('ntRefresh()');await settle();assert.equal(sub,null);assert.equal(disableCalls,2);assert.equal(registerCalls,3);assert.equal(el('#ntPushEnable').disabled,false);await run('ntPushEnable()');assert.equal(registerCalls,4);assert(sub);
 console.log('PASS opt-in only; Android subscription; test; iPhone installed-mode guard; no duplicate local alert; separate account; offline failure; logout/disable.');
})().catch(e=>{console.error(e);process.exit(1)});
