const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {randomUUID}=require('node:crypto');
async function setup({share=false,missing=false}={}){
 const ctx={uid:randomUUID(),team:randomUUID(),club:randomUUID()},pid=randomUUID();
 const shared={club_id:ctx.club,team_id:ctx.team},scope={...shared,owner_id:ctx.uid};
 const row={...scope,id:randomUUID(),created_at:new Date().toISOString(),label:'Privé',payload:{...scope,version:1,sources:{
  player_media_assets:[{...shared,player_id:pid,photo_path:ctx.team+'/players/'+pid+'/file.jpg'}],
  team_media_assets:[{...shared,group_photo_path:ctx.team+'/group/team.jpg'}],players:[{id:pid}]}}};
 const elements={},objects=new Map(),state={reads:0,scope:ctx},pass='essai-12345';
 function node(){return {value:'',checked:false,events:{},children:[],focus(){state.focus=this},replaceChildren(...cs){this.children=cs},append(...cs){this.children.push(...cs)},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},addEventListener(k,fn){this.events[k]=fn}}}
 const el=id=>elements[id]??=node();
 const c=vm.createContext({document:{getElementById:el,createElement:node},URL:{createObjectURL:b=>{const id='blob:'+randomUUID();objects.set(id,b);return id},revokeObjectURL:id=>objects.delete(id)},crypto,File,Blob,TextEncoder,TextDecoder,btoa,atob,Uint8Array,navigator:share?{canShare:()=>true,share:async data=>{state.shared=data.files[0];throw Object.assign(Error('Cancel'),{name:'AbortError'})}}:{}});
 vm.runInContext(fs.readFileSync('backup-center.js','utf8'),c);
 const api=c.CoachBackupCenter,center=api.create({scope:()=>state.scope,scopeLabel:()=>'Équipe',ready:()=>true,local:()=>({}),rpc:async()=>({enabled:true,count:1,bytes:1}),table:async q=>{if(q.includes(',payload'))state.reads++;return [structuredClone(row)]},readMedia:async (scope,path)=>missing&&path.includes('/group/')?null:new Blob([new Uint8Array(path.includes('/group/')?242671:2596904)],{type:'image/jpeg'})});
 center.bind();await center.open();
 const event=async(id,ev='click')=>{const e={target:el(id),preventDefault(){this.prevented=true}};el(id).events[ev](e);while(center.isBusy())await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));return e};
 const type=async (p=pass,r=p)=>{el('bkPassword').value=p;el('bkPasswordConfirm').value=r;await event('bkPassword','input');await event('bkPasswordConfirm','input')};
 return {center,el,state,type,event,objects,api,pass,ctx};
}
test('invalid input stays editable and the affected field is focused before any read',async()=>{
 const {el,state,type,event}=await setup();
 await type('abc');await event('bkExport');assert.match(el('bkPasswordHint').textContent,/7 caractères/);assert.equal(el('bkPassword').value,'abc');assert.equal(state.focus,el('bkPassword'));
 await type('essai-12345','different');await event('bkExport');assert.equal(state.focus,el('bkPasswordConfirm'));assert.equal(el('bkPasswordConfirm').value,'different');assert.match(el('bkPasswordHint').textContent,/différents/);assert.equal(state.reads,0);
});
test('encrypted photo export downloads repeatedly and opens with the same password, reset revokes URL',async()=>{
 const {el,state,type,event,objects,api,center,pass,ctx}=await setup();
 await type();el('bkIncludeMedia').checked=true;await event('bkExport');
 assert.equal(el('bkPassword').value,'');assert.equal(el('bkPasswordConfirm').value,'');assert.equal(el('bkShare').hidden,true);assert.equal(el('bkSaveOptions').hidden,false);
 const a=el('bkDownload');assert.match(a.download,/-medias.coachpro.json$/);assert.match(el('bkSaveSummary').textContent,/2 fichier.*0 manquant/);
 await event('bkDownload');await event('bkDownload');assert.equal(state.reads,1);const saved=objects.get(a.href);assert(saved.size>2800000);
 const text=await saved.text();assert(!text.includes('Privé'));const decrypted=await api.decryptArchive(JSON.parse(text),pass);assert.equal((await api.verifyMedia(decrypted,ctx)).files,2);
 await type(pass,'');el('bkFile').files=[saved];await event('bkFile','change');assert.match(el('bkExportStatus').textContent,/contrôlé/);assert.equal(objects.size,1);center.reset();assert.equal(objects.size,0);assert(!a.href);
});
test('cancelled share keeps encrypted download, private links rejected after account change',async()=>{
 const {el,state,type,event,objects}=await setup({share:true,missing:true});
 await type();el('bkIncludeMedia').checked=true;await event('bkExport');assert.equal(el('bkShare').hidden,false);assert.match(el('bkSaveSummary').textContent,/1 manquant/);await event('bkShare');assert.match(el('bkExportStatus').textContent,/annulé/);assert.equal(state.shared.type,'application/json');assert.equal(objects.size,1);
 state.scope={...state.scope,uid:randomUUID()};assert((await event('bkDownload')).prevented);assert.equal(objects.size,0);
});
test('media checkbox invalidates a previous archive and no missing files are silently implied',async()=>{
 const {el,type,event,objects}=await setup();await type();await event('bkExport');assert.match(el('bkSaveSummary').textContent,/Sans photos/);el('bkIncludeMedia').checked=true;await event('bkIncludeMedia','change');assert.equal(objects.size,0);assert.equal(el('bkSaveOptions').hidden,true);
});
