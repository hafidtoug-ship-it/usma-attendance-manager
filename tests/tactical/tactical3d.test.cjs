const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=fs.existsSync(path.join(__dirname,'index.html'))?__dirname:path.resolve(__dirname,'../..'),C=require(path.join(root,'tactical3d.js'));
const index=fs.readFileSync(path.join(root,'index.html'),'utf8'),editor=index.slice(index.indexOf('/* CoachPro tactical editor.'),index.indexOf('/* =========================================================\n   SÉANCES',index.indexOf('/* CoachPro tactical editor.')));
const cp=v=>JSON.parse(JSON.stringify(v));
test('Court dimensions, ten numbered players, geometry and exact reversible camera on full and half court',()=>{
 assert.equal(C.defs.filter(d=>d.type==='attack').length,5);assert.equal(C.defs.filter(d=>d.type==='defense').length,5);
 for(const type of ['full','half']){const g=C.geometry(type);assert.equal(g.b.length,type==='half'?14:28);assert.equal(g.hoops.length,type==='half'?1:2);for(const h of g.hoops)assert.equal(Math.abs(h.h),12.425);for(const yaw of [-2,-.45,0,2])for(const elevation of [.3,.76,Math.PI/2])for(const pt of [{x:3,y:8},{x:50,y:50},{x:94,y:86}]){const c=C.camera(type,390,340,{yaw,elevation,zoom:1.3}),w=C.point(pt,type),p=c.project(w.x,w.z),b=c.unproject(p.x,p.y);assert(Math.abs(b.x-w.x)<1e-8);assert(Math.abs(b.z-w.z)<1e-8);assert.deepEqual(C.percent(b.x,b.z,type),pt);}}
 const g=C.geometry('full');assert(g.lines.some(l=>l.pts.some(p=>Math.abs(p[1]-6.6)<1e-8)));assert.match(C.svgMarkup('half'),/width="140"/);
});
test('10 editable presets, correct perimeter, continuous movement and stable IDs',()=>{
 for(const name of ['horns','pickroll','repick','sideline','baseline','pressbreak','transition','packline','zone23','zone131']){let i=0;const p=C.preset(name,()=>String(++i));assert(p.frames.length>=2);assert.equal(p.type,['pressbreak','transition'].includes(name)?'full':'half');const untouched=JSON.stringify(p);const a=p.frames[0],b=p.frames[1],mid=C.interpolate(a,b,.5);assert.equal(mid.length,a.length);for(const q of mid){const old=a.find(x=>x.id===q.id),next=b.find(x=>x.id===q.id);assert(old&&next);assert(Math.abs(q.x-(old.x+next.x)/2)<1e-8);assert(q.x>=0&&q.x<=100&&q.y>=0&&q.y<=100);}assert.equal(JSON.stringify(p),untouched);assert(C.movements(a,b,p.type).length>0);if(p.mode==='defense')assert(a.some(x=>x.piece==='d4')&&a.some(x=>x.piece==='d5'));}
});
function setup(){
 const els=new Map();function node(id=''){return {id,style:{},dataset:{},value:id==='courtType'?'full':id==='tacticSpeed'?'1':id==='playMode'?'attaque':'',children:[],handlers:{},checked:true,clientWidth:0,clientHeight:0,classList:{add(){},remove(){},contains(){return false;},toggle(){return false;}},append(...x){this.children.push(...x);},appendChild(x){this.children.push(x);},remove(){},setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];},addEventListener(k,f){this.handlers[k]=f;},click(){this.handlers.click?.({target:this});},getBoundingClientRect(){return {left:0,top:0,width:100,height:100};},setPointerCapture(){},closest(){return null;}};}
 const el=id=>{if(!els.has(id))els.set(id,node(id));return els.get(id);};let uid=0,raf=0,saves=0,queue=new Map(),player=false;const original={id:'legacy',nom:'Ancien système',mode:'defense',courtType:'half',pieces:[{id:'x',piece:'d4',x:72,y:34}],frames:[[{id:'x',piece:'d4',x:40,y:34}],[{id:'x',piece:'d4',x:60,y:34}]],date:'2026-12-20'};
 const db={plays:[cp(original)]},ctx={CoachTactical3D:C,db,profil:{role:'coach'},maSession:{user:{id:'u'}},CLUB_ID:'club',TEAM_ID:'team',window:{addEventListener(){},devicePixelRatio:1},document:{createElement:()=>node(),createElementNS:()=>node(),addEventListener(){}},$:q=>el(q.slice(1)),$$:()=>[],estJoueuse:()=>player,estConnecte:()=>true,uid:()=>String(++uid),todayISO:()=> '2026-12-29',fr:x=>x,save:()=>saves++,toast(){},confirm:()=>true,requestAnimationFrame:f=>{queue.set(++raf,f);return raf;},cancelAnimationFrame:id=>queue.delete(id),URL:{revokeObjectURL(){}},setTimeout,console};vm.createContext(ctx);vm.runInContext(editor,ctx);
 const run=code=>vm.runInContext(code,ctx),tick=t=>{const q=[...queue.values()];queue.clear();for(const f of q)f(t);};return {ctx,run,tick,el,original,saves:()=>saves,player:v=>player=v};
}
test('Draft, add/insert, drag without merging, undo, save as new copy; old record and frame IDs unchanged',()=>{
 const {ctx,run,original,saves}=setup();
 run("pieceSelectionnee='a1';tacticPlace(20,30);pieceSelectionnee='d4';tacticPlace(50,50);tacticAdd();tacticMove(plateau[0].id,50,50);tacticAdd();tacticMove(plateau[0].id,70,65);");
 assert.equal(run('tacticFrames.length'),3);assert.equal(run('tacticFrames[1].length'),2);assert.equal(run('tacticFrames[1][0].x'),50);assert.equal(run('tacticFrames[0][0].x'),20);
 run('tacticShow(0);tacticAdd();tacticMove(plateau[0].id,33,44);');assert.equal(run('tacticFrames.length'),4);assert.equal(run('tacticFrames[2][0].x'),50);assert.equal(run('tacticFrames[3][0].x'),70);
 run('tacticUndo()');assert.equal(run('tacticFrames[1][0].x'),20);
 run("$('#playName').value='Nouvelle copie';tacticSave()");assert.equal(saves(),1);assert.equal(ctx.db.plays.length,2);assert.deepEqual(ctx.db.plays[0],original);assert.equal(ctx.db.plays[1].frames.length,4);assert.equal(ctx.db.plays[1].frames[3][0].x,70);
 run('tacticApplySaved(db.plays[0])');assert.equal(run('tacticFrames.length'),3);assert.equal(run('tacticFrames[2][0].x'),72);assert.deepEqual(ctx.db.plays[0],original);
 run('tacticMove(plateau[0].id,10,11);tacticIdentityReset()');assert.equal(run('plateau.length'),0);assert.deepEqual(ctx.db.plays[0],original);
});
test('Playback does not write/interpolate stored coordinates; player cannot edit; scope change clears draft only',()=>{
 const {ctx,run,tick,player,original,saves}=setup();run('tacticApplySaved(db.plays[0]);tacticCheckIdentity()');const before=run('JSON.stringify(tacticFrames)');
 run('tacticPlay()');tick(0);tick(600);assert.equal(run('tacticVisual.pieces[0].x'),50);assert.equal(run('JSON.stringify(tacticFrames)'),before);tick(2400);assert.equal(run('tacticPlaying'),false);assert.equal(run('plateau[0].x'),72);assert.equal(run('JSON.stringify(tacticFrames)'),before);
 player(true);run("tacticMove(plateau[0].id,0,0);tacticSave();");assert.equal(run('plateau[0].x'),72);assert.equal(saves(),0);player(false);ctx.TEAM_ID='other';run('tacticCheckIdentity()');assert.equal(run('plateau.length'),0);assert.deepEqual(ctx.db.plays[0],original);
});
test('DOM IDs exist once; legacy 3D loop absent; previous offline and push integration still present',()=>{
 const idlist=[...editor.matchAll(/\$\('#([^']+)'\)/g)].map(m=>m[1]);for(const id of new Set(idlist))assert.equal((index.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 assert(index.includes('/tactical3d.js?v=4'));assert(!index.includes('CoachPro Tactical 3D — rendu Canvas 2D'));assert(index.includes('ofCheckShell'));assert(index.includes('ntPushSignOut'));assert(index.includes('planProSystemCopy'));
});
test('Manual symbols are valid, distinct, projected in both views, and presets include coach instructions',()=>{
 const project=(x,y)=>({x:x*4,y:y*3}),a={id:'m',x1:10,y1:20,x2:80,y2:65,label:'Pick 5'};
 const kinds=['cut','pass','dribble','screen','roll','shot','text'];const shapes=kinds.map(kind=>C.markShape({...a,kind},project));
 assert(shapes.every(Boolean));assert(shapes[1].style.dash.length);assert(shapes[2].points.length>10);assert.equal(shapes[3].head.length,2);assert(shapes[4].points.length>10);assert.equal(shapes[6].label,'Pick 5');assert.equal(shapes[6].points.length,0);
 assert.equal(C.cleanMark({...a,kind:'bad'}),null);assert.equal(C.cleanMark({...a,kind:'cut',x1:Infinity}),null);
 let i=0;const p=C.preset('pickroll',()=>String(++i));assert.equal(p.tactical.steps.length,p.frames.length);assert(p.tactical.steps[0].marks.some(m=>m.kind==='screen'));assert(p.tactical.steps[1].marks.some(m=>m.kind==='pass'));assert(p.tactical.description);
});
test('Draw, undo, step notes, save and reload without cross-step changes or mutation of existing plays',()=>{
 const {ctx,run,original,saves,player}=setup();run("tacticPlace(10,20);tacticSelectTool('pass');$('#tacticMarkLabel').value='Passe 1-2';tacticMarkGesture({x:10,y:20},{x:60,y:40},true);tacticMeta.description='Spacing';tacticMeta.steps[0].note='Passe puis coupe';tacticAdd();tacticSelectTool('screen');tacticMarkGesture({x:20,y:30},{x:20,y:30},false);tacticMarkGesture({x:40,y:50},{x:40,y:50},false);");
 assert.equal(run('tacticMeta.steps[0].marks[0].kind'),'pass');assert.equal(run('tacticMeta.steps[1].marks[0].kind'),'screen');
 run('tacticUndo()');assert.equal(run('tacticMeta.steps[1].marks.length'),0);assert.equal(run('tacticMeta.steps[0].marks.length'),1);
 run("tacticSelectTool('roll');tacticAddMark({x:10,y:20},{x:80,y:40});$('#playName').value='Système 1';tacticSave()");assert.equal(saves(),1);assert.deepEqual(ctx.db.plays[0],original);const saved=cp(ctx.db.plays[1]);assert.equal(saved.tactical.description,'Spacing');
 run('tacticReset();tacticApplySaved(db.plays[1])');assert.equal(run('tacticMeta.steps[0].note'),'Passe puis coupe');assert.equal(run('tacticMeta.steps[1].marks[0].kind'),'roll');
 player(true);run("tacticSelectTool('cut');tacticAddMark({x:1,y:1},{x:99,y:99});tacticSave();");assert.equal(saves(),1);assert.deepEqual(cp(ctx.db.plays[1]),saved);
 const payload=run('tacticSharedPayload(db.plays[1])');assert.equal(payload.name,'Système 1');assert.equal(payload.tactical.steps.length,payload.frames.length);assert.equal(payload.tactical.steps[0].marks[0].label,'Passe 1-2');assert(!('owner_id' in payload));
});
