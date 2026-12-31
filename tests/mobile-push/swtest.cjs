const vm=require('vm'),fs=require('fs'),assert=require('assert/strict');const handlers=new Map(),notifications=[],opened=[],messages=[];let hasClient=false;
const cache=new Map(),caches={open:async()=>({put:async(k,v)=>cache.set(k,v),match:async k=>cache.get(k)?.clone()})};
const self={location:{origin:'https://hafidtougbasket.vercel.app'},registration:{showNotification:async(title,options)=>notifications.push({title,...options})},clients:{matchAll:async()=>hasClient?[{url:'https://hafidtougbasket.vercel.app/',focus:async()=>{},postMessage:m=>messages.push(m)}]:[],openWindow:async u=>opened.push(u)},addEventListener:(name,f)=>handlers.set(name,f)};
vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,'../../sw.js'),'utf8'),{self,URL,Promise,caches,Response,Date});
async function fire(event,data){let pending;handlers.get(event)({...data,waitUntil:p=>pending=p});await pending;}
(async()=>{
 await fire('push',{data:{json:()=>({type:'coachpro',test:true,title:'SECRET',body:'PRIVATE'})}});assert.equal(notifications.length,1);assert(notifications[0].body.includes('test'));assert(!JSON.stringify(notifications).includes('SECRET'));assert(!JSON.stringify(notifications).includes('PRIVATE'));
 assert((await cache.get('/__coachpro-test-receipt').clone().json()).receivedAt>0);
 await fire('notificationclick',{notification:{tag:'coachpro-notifications',data:notifications[0].data,close(){}}});assert((await cache.get('/__coachpro-test-receipt').clone().json()).clickedAt>0);
 await fire('push',{data:{json:()=>({type:'coachpro'})}});assert.equal(notifications.length,2);
 await fire('push',{data:{json:()=>({type:'unknown'})}});assert.equal(notifications.length,2);
 await fire('notificationclick',{notification:{tag:'coachpro-notifications',close(){}}});assert.equal(opened[0],'/?notifications=1');
 hasClient=true;await fire('notificationclick',{notification:{tag:'coachpro-notifications',close(){}}});assert.equal(messages[0].type,'COACHPRO_OPEN_NOTIFICATIONS');
 console.log('PASS push received without page; no private payload shown; click opens inbox; existing window focused.');
})().catch(e=>{console.error(e);process.exit(1)});
