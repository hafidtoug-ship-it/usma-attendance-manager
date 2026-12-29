/* Coach TOUG Pro: independent 3D projection, FIBA court geometry, animation, GIF. */
(function(root){
'use strict';
const PI=Math.PI,TAU=2*PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),num=(v,d=50)=>typeof v==='number'&&Number.isFinite(v)?v:d;
const defs=[...Array.from({length:5},(_,i)=>({id:'a'+(i+1),type:'attack',label:String(i+1)})),...Array.from({length:5},(_,i)=>({id:'d'+(i+1),type:'defense',label:'X'+(i+1)})),{id:'ball',type:'ball',label:'🏀'},{id:'screen',type:'screen',label:'Écran'},{id:'cone',type:'cone',label:'Plot'}];
const definition=id=>defs.find(d=>d.id===id)||{id,type:'other',label:'?'};
const colors={attack:'#d84b45',defense:'#3477c7',ball:'#f5a03e',screen:'#f8d464',cone:'#ad7aec',other:'#8b98a8'};
const bounds=type=>({min:type==='half'?0:-14,max:14,length:type==='half'?14:28,center:type==='half'?7:0});
function point(p,type){const b=bounds(type);return {x:b.min+b.length*clamp(num(p.x),0,100)/100,z:(clamp(num(p.y),0,100)/100-.5)*15};}
function percent(x,z,type){const b=bounds(type);return {x:Math.round(clamp((x-b.min)/b.length*100,0,100)*10)/10,y:Math.round(clamp((z+7.5)/15*100,0,100)*10)/10};}
const rect=(a,b,c,d,y=0)=>[[a,b,y],[c,b,y],[c,d,y],[a,d,y]];
function arc(x,z,r,a=0,b=TAU,y=0,n=48){return Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [x+r*Math.cos(t),z+r*Math.sin(t),y];});}
function geometry(type){
 const b=bounds(type),lines=[],areas=[],hoops=[],line=(pts,dash=false)=>lines.push({pts,dash});
 line([...rect(b.min,-7.5,b.max,7.5),[b.min,-7.5,0]]);
 if(type==='half')line(arc(0,0,1.8,-PI/2,PI/2));else{line([[0,-7.5],[0,7.5]]);line(arc(0,0,1.8));}
 for(const side of type==='half'?[1]:[-1,1]){
  const end=side*14,ft=side*8.2,h=side*12.425,board=side*12.8,to=(d,z)=>[side*(14-d),z];
  areas.push(rect(Math.min(ft,end),-2.45,Math.max(ft,end),2.45));line([to(0,-2.45),to(5.8,-2.45),to(5.8,2.45),to(0,2.45)]);
  const a=side===1?PI/2:-PI/2;line(arc(ft,0,1.8,a,a+PI));line(arc(ft,0,1.8,a+PI,a+TAU),true);
  const z=6.6,t=Math.asin(z/6.75),join=1.575+Math.sqrt(6.75**2-z*z);
  line([to(0,-z),to(join,-z),...Array.from({length:65},(_,i)=>{let a=-t+2*t*i/64;return to(1.575+6.75*Math.cos(a),6.75*Math.sin(a));}),to(0,z)]);
  line(arc(h,0,1.3,a,a+PI));
  for(const sign of [-1,1])for(const d of [1.75,2.6,3.6,4.6])line([to(d,sign*2.45),to(d,sign*2.58)]);
  hoops.push({side,h,board});
 }
 return {b,lines,areas,hoops};
}
const defaultCamera={yaw:-.45,elevation:.76,zoom:1};
function camera(type,w,h,o={}){
 const b=bounds(type),yaw=num(o.yaw,defaultCamera.yaw),e=clamp(num(o.elevation,.76),.3,PI/2),zoom=clamp(num(o.zoom,1),.68,2.4),ca=Math.cos(yaw),sa=Math.sin(yaw),ce=Math.cos(e),se=Math.sin(e),d=type==='half'?35:47,ty=.9;
 function uv(x,z,y=0){const dx=x-b.center,dy=y-ty,rx=ca*dx-sa*z,rz=sa*dx+ca*z,depth=d-rz*ce-dy*se;return {u:rx/depth,v:(rz*se-dy*ce)/depth,depth};}
 const samples=[];for(const x of [b.min-1.3,b.max+1.3])for(const z of [-8.5,8.5])for(const y of [0,3.95])samples.push(uv(x,z,y));
 const u0=Math.min(...samples.map(p=>p.u)),u1=Math.max(...samples.map(p=>p.u)),v0=Math.min(...samples.map(p=>p.v)),v1=Math.max(...samples.map(p=>p.v)),f=Math.min(w*.94/(u1-u0),h*.91/(v1-v0))*zoom,cx=w/2-f*(u0+u1)/2,cy=h/2-f*(v0+v1)/2;
 function project(x,z,y=0){const p=uv(x,z,y);return {x:cx+f*p.u,y:cy+f*p.v,scale:f/p.depth,depth:p.depth};}
 function unproject(sx,sy){const u=(sx-cx)/f,v=(sy-cy)/f,oy=ty+d*se,dy=-se-v*ce,rz=d*ce,drz=-ce+v*se;if(dy>=-1e-8)return null;const t=-oy/dy;return {x:b.center+sa*rz+t*(ca*u+sa*drz),z:ca*rz+t*(-sa*u+ca*drz)};}
 return {project,unproject,w,h};
}
function interpolate(a,b,t){t=clamp(t,0,1);if(t===1)return b.map(p=>({...p}));const old=new Map(a.map(p=>[p.id,p])),next=new Map(b.map(p=>[p.id,p])),out=[];for(const p of a){const q=next.get(p.id);if(q)out.push({...p,piece:t<.5?p.piece:q.piece,x:num(p.x)+(num(q.x)-num(p.x))*t,y:num(p.y)+(num(q.y)-num(p.y))*t});else if(t<.5)out.push({...p});}if(t>=.5)for(const q of b)if(!old.has(q.id))out.push({...q});return out;}
function movements(a,b,type){const old=new Map((a||[]).map(p=>[p.id,p]));return (b||[]).flatMap(p=>{const q=old.get(p.id);if(!q)return [];const x=point(q,type),y=point(p,type);return Math.hypot(x.x-y.x,x.z-y.z)>.16?[{a:x,b:y,type:definition(p.piece).type}]:[];});}
function path(ctx,cam,pts,stroke,width=1,closed=false,fill=null,dash=[]){if(!pts.length)return;ctx.beginPath();pts.forEach((p,i)=>{const q=cam.project(...p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);});if(closed)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}}
function cylinder(ctx,cam,x,z,r,y0,y1,color){
 const bottom=arc(x,z,r,0,TAU,y0,20),top=arc(x,z,r,0,TAU,y1,20),faces=[];
 for(let i=0;i<20;i++){const pts=[bottom[i],bottom[i+1],top[i+1],top[i]];faces.push({pts,depth:pts.reduce((s,p)=>s+cam.project(...p).depth,0)/4});}
 faces.sort((a,b)=>b.depth-a.depth);for(const f of faces){path(ctx,cam,f.pts,null,0,true,color);path(ctx,cam,f.pts,null,0,true,'#141b2a28');}path(ctx,cam,top,'#1c2938',.9,true,color);
}
function floor(ctx,cam,type){
 const {b,lines,areas}=geometry(type),g=ctx.createLinearGradient(0,0,0,cam.h);g.addColorStop(0,'#263644');g.addColorStop(1,'#121c2a');ctx.fillStyle=g;ctx.fillRect(0,0,cam.w,cam.h);
 path(ctx,cam,rect(b.min-.65,-8.15,b.max+.65,8.15,-.13),'#151c28',1,true,'#273747');
 path(ctx,cam,rect(b.min,-7.5,b.max,7.5),null,0,true,'#c99459');
 const palette=['#d5a76d','#d2a269','#cb9861','#d6ab74','#d0a16a','#cfa06a'];
 for(let k=0;k<30;k++){const z=-7.5+k*.5;for(let j=0;j<=Math.ceil(b.length/2.8);j++){const a=Math.max(b.min,b.min+j*2.8-(k%2)*1.4),d=Math.min(b.max,b.min+(j+1)*2.8-(k%2)*1.4);if(d>a)path(ctx,cam,rect(a,z,d,z+.5,.003),'#986b4236',.45,true,palette[(k*7+j*3)%6]);}}
 for(const a of areas)path(ctx,cam,a,null,0,true,'#754d4440');
 for(const l of lines)path(ctx,cam,l.pts.map(p=>[p[0],p[1],.018]),'#fffaf1',Math.max(1.1,Math.min(2.2,cam.w/450)),false,null,l.dash?[4,4]:[]);
}
function hoop(ctx,cam,o){const {side,h,board}=o,post=side*14.7,s=cam.project(post,0,0).scale;path(ctx,cam,[[post,0,.1],[post,0,3.8],[board,0,3.65]],'#d5dee8',Math.max(2.5,Math.min(7,s*.17)));cylinder(ctx,cam,post,0,.19,0,1.55,'#253e63');
 path(ctx,cam,[[board,-.9,2.88],[board,.9,2.88],[board,.9,3.93],[board,-.9,3.93]],'#eef5ff',1.5,true,'#b6d6e692');
 path(ctx,cam,[[board,-.295,3.05],[board,.295,3.05],[board,.295,3.5],[board,-.295,3.5]],'#fff',1,true);
 path(ctx,cam,arc(h,0,.225,0,TAU,3.05,24),'#fd8b38',Math.max(1.5,s*.065));
 const a=arc(h,0,.225,0,TAU,3.03,12),b=arc(h,0,.13,0,TAU,2.63,12);for(let i=0;i<12;i++)path(ctx,cam,[a[i],b[(i+1)%12]],'#e9f1f4dd',.8);path(ctx,cam,b,'#e9f1f4aa',.8);
}
function arrow(ctx,cam,v){const a=cam.project(v.a.x,v.a.z,.06),b=cam.project(v.b.x,v.b.z,.06),dist=Math.hypot(b.x-a.x,b.y-a.y);if(dist<5)return;const color=v.type==='ball'?'#ffdc70':v.type==='defense'?'#1e5a99':'#a32d32';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=color;ctx.lineWidth=2.3;ctx.setLineDash(v.type==='ball'?[5,4]:[]);ctx.stroke();ctx.setLineDash([]);const angle=Math.atan2(b.y-a.y,b.x-a.x),r=Math.min(10,dist*.4);ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-r*Math.cos(angle-.53),b.y-r*Math.sin(angle-.53));ctx.lineTo(b.x-r*Math.cos(angle+.53),b.y-r*Math.sin(angle+.53));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
// Manual annotations use court-relative coordinates, independent of camera and screen size.
const markKinds=Object.freeze({cut:{label:'Déplacement',color:'#173b64'},pass:{label:'Passe',color:'#00634f',dash:[7,5]},dribble:{label:'Dribble',color:'#165dc4'},screen:{label:'Écran',color:'#79207c'},roll:{label:'Roll / Repick',color:'#a62930'},shot:{label:'Tir',color:'#633f0d',dash:[2,5]},text:{label:'Texte',color:'#182a42'}});
function cleanMark(m){if(!m||!Object.hasOwn(markKinds,m.kind)||!['x1','y1','x2','y2'].every(k=>typeof m[k]==='number'&&Number.isFinite(m[k])))return null;return {id:String(m.id||'mark').slice(0,160),kind:m.kind,x1:clamp(m.x1,0,100),y1:clamp(m.y1,0,100),x2:clamp(m.x2,0,100),y2:clamp(m.y2,0,100),label:String(m.label||'').slice(0,60)};}
function cleanTactical(t,frames){return {version:1,description:typeof t?.description==='string'?t.description.slice(0,1000):'',steps:Array.from({length:frames},(_,i)=>{const step=t?.steps?.[i];return {note:typeof step?.note==='string'?step.note.slice(0,500):'',marks:(Array.isArray(step?.marks)?step.marks:[]).slice(0,80).map(cleanMark).filter(Boolean)};})};}
function markShape(m,project){const q=cleanMark(m);if(!q)return null;const a=project(q.x1,q.y1),b=project(q.x2,q.y2),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ux=dx/(len||1),uy=dy/(len||1),nx=-uy,ny=ux;const style=markKinds[q.kind];if(q.kind==='text')return {style,points:[],head:[],label:q.label||'Texte',anchor:a};if(len<3)return null;
 const pts=[];const count=q.kind==='dribble'?Math.max(12,Math.min(80,Math.round(len/3))):q.kind==='roll'?24:1;
 for(let i=0;i<=count;i++){const t=i/count,offset=q.kind==='dribble'?Math.sin(t*Math.PI*2*Math.max(2,Math.round(len/19)))*Math.min(4,len*.1):q.kind==='roll'?Math.sin(t*Math.PI)*Math.min(20,len*.22):0;pts.push({x:a.x+dx*t+nx*offset,y:a.y+dy*t+ny*offset});}
 const tail=pts[pts.length-2],ang=Math.atan2(b.y-tail.y,b.x-tail.x),r=Math.min(11,len*.36);const head=q.kind==='screen'?[{x:b.x+nx*r,y:b.y+ny*r},{x:b.x-nx*r,y:b.y-ny*r}]:[{x:b.x-r*Math.cos(ang-.53),y:b.y-r*Math.sin(ang-.53)},b,{x:b.x-r*Math.cos(ang+.53),y:b.y-r*Math.sin(ang+.53)}];return {style,points:pts,head,label:q.label,anchor:{x:(a.x+b.x)/2+nx*10,y:(a.y+b.y)/2+ny*10}};}
function drawMark(ctx,cam,m,type){const sh=markShape(m,(x,y)=>{const q=point({x,y},type);return cam.project(q.x,q.z,.08);});if(!sh)return;const trace=pts=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));};ctx.save();ctx.lineCap='round';ctx.lineJoin='round';for(const [color,width] of [['#fff5df',5.2],[sh.style.color,2.8]]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(sh.style.dash||[]);if(sh.points.length){trace(sh.points);ctx.stroke();}ctx.setLineDash([]);if(sh.head.length){trace(sh.head);ctx.stroke();}}if(sh.label){ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(sh.label).width+10;ctx.fillStyle='#fff5df';ctx.fillRect(sh.anchor.x-w/2,sh.anchor.y-10,w,20);ctx.fillStyle=sh.style.color;ctx.fillText(sh.label,sh.anchor.x,sh.anchor.y);}ctx.restore();}
function piece(ctx,cam,p,type,selected){
 const d=definition(p.piece),{x,z}=point(p,type),color=colors[d.type],g=cam.project(x,z,0);let hit={id:p.id,midX:g.x,top:g.y-12,bottom:g.y+9,r:14,depth:g.depth};
 path(ctx,cam,arc(x+.1,z+.09,.42,0,TAU,.012,20),null,0,true,'#11151e35');if(selected)path(ctx,cam,arc(x,z,.65,0,TAU,.035,28),'#fff',2);
 if(['attack','defense','other'].includes(d.type)){
  cylinder(ctx,cam,x,z,.36,.02,.18,color);cylinder(ctx,cam,x,z,.27,.18,1.05,color);
  const top=cam.project(x,z,1.27),r=clamp(top.scale*.25,4,17),gr=ctx.createRadialGradient(top.x-r*.35,top.y-r*.4,0,top.x,top.y,r);
  gr.addColorStop(0,'#e9f0f6');gr.addColorStop(1,'#8d9cad');ctx.beginPath();ctx.arc(top.x,top.y,r,0,TAU);ctx.fillStyle=gr;ctx.fill();ctx.strokeStyle='#253343';ctx.lineWidth=1;ctx.stroke();
  const label=cam.project(x,z,1.78),fs=clamp(g.scale*.53,12,22),bw=d.label.length*fs*.65+10,bh=fs+6;ctx.beginPath();ctx.roundRect?ctx.roundRect(label.x-bw/2,label.y-bh/2,bw,bh,5):ctx.rect(label.x-bw/2,label.y-bh/2,bw,bh);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.4;ctx.stroke();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+fs+'px system-ui,sans-serif';ctx.fillText(d.label,label.x,label.y+.5);
  hit={...hit,midX:label.x,top:label.y-bh/2,bottom:g.y+5,r:Math.max(15,bw/2+3)};
 }else if(d.type==='ball'){
  const c=cam.project(x,z,.34),r=clamp(c.scale*.24,5,13),gr=ctx.createRadialGradient(c.x-r*.35,c.y-r*.45,0,c.x,c.y,r);gr.addColorStop(0,'#ffd28a');gr.addColorStop(1,'#b8531f');ctx.beginPath();ctx.arc(c.x,c.y,r,0,TAU);ctx.fillStyle=gr;ctx.fill();ctx.strokeStyle='#643012';ctx.lineWidth=1.2;ctx.stroke();ctx.beginPath();ctx.moveTo(c.x-r,c.y);ctx.lineTo(c.x+r,c.y);ctx.moveTo(c.x,c.y-r);ctx.bezierCurveTo(c.x-r*.55,c.y-r*.45,c.x-r*.55,c.y+r*.45,c.x,c.y+r);ctx.stroke();hit={...hit,midX:c.x,top:c.y-r,bottom:c.y+r,r:Math.max(r+6,13)};
 }else if(d.type==='screen'){cylinder(ctx,cam,x,z,.35,0,.12,'#555');path(ctx,cam,[[x,z-.48,.18],[x,z+.48,.18],[x,z+.48,1.02],[x,z-.48,1.02]],'#fff3c2',1.2,true,color);}
 else {const a=arc(x,z,.26,0,TAU,0,16);for(let i=0;i<16;i++)path(ctx,cam,[a[i],a[i+1],[x,z,.65]],null,0,true,i%2?color:'#8f5ed3');}
 return hit;
}
function background(ctx,w,h,o={}){const type=o.type==='half'?'half':'full';floor(ctx,camera(type,w,h,o.camera),type);}
function draw(ctx,w,h,o={}){const type=o.type==='half'?'half':'full',cam=camera(type,w,h,o.camera),items=(o.pieces||[]).filter(p=>p&&typeof p.id==='string').slice(0,300).map(p=>{const q=point(p,type);return {p,depth:cam.project(q.x,q.z,0).depth};});
 if(o.backgroundCanvas)ctx.drawImage(o.backgroundCanvas,0,0,w,h);else floor(ctx,cam,type);if(o.paths!==false){if(o.marks?.length)for(const m of o.marks)drawMark(ctx,cam,m,type);else for(const v of movements(o.from,o.to,type))arrow(ctx,cam,v);}
 for(const b of geometry(type).hoops)items.push({b,depth:cam.project(b.h,0,1.7).depth});items.sort((a,b)=>b.depth-a.depth||((a.p?.piece==='ball'?1:0)-(b.p?.piece==='ball'?1:0)));
 const hits=[];for(const i of items)i.b?hoop(ctx,cam,i.b):hits.push(piece(ctx,cam,i.p,type,i.p.id===o.selected));return {cam,hits};}
function hit(scene,x,y){return [...(scene?.hits||[])].reverse().find(p=>Math.abs(x-p.midX)<=p.r&&y>=p.top-4&&y<=p.bottom+5)?.id||null;}
function svgMarkup(type){const {b,lines,areas,hoops}=geometry(type),px=p=>((p[0]-b.min)*10).toFixed(2)+','+((p[1]+7.5)*10).toFixed(2);return '<rect width="'+b.length*10+'" height="150" fill="#d0a168"/>'+areas.map(p=>'<polygon points="'+p.map(px).join(' ')+'" fill="#a57451"/>').join('')+lines.map(l=>'<polyline points="'+l.pts.map(px).join(' ')+'" fill="none" stroke="#fff" stroke-width=".85"'+(l.dash?' stroke-dasharray="2 2"':'')+'/>').join('')+hoops.map(o=>'<line x1="'+(o.board-b.min)*10+'" x2="'+(o.board-b.min)*10+'" y1="66" y2="84" stroke="#24313d" stroke-width="1.8"/><circle cx="'+(o.h-b.min)*10+'" cy="75" r="2.25" fill="none" stroke="#c94b20" stroke-width="1.3"/>').join('');}
const PRESETS={
horns:{a:[['a1',2,0],['a2',10.6,-6.4],['a3',10.6,6.4],['a4',7.2,-2.5],['a5',7.2,2.5],['ball',2,.6]],s:[{a1:[6,-3],a4:[9.4,-1.5],ball:[6,-2.4]},{a1:[8,-5],a4:[11.6,-1],ball:[11.6,-.4]}]},
pickroll:{a:[['a1',3,0],['a2',10.8,-6.4],['a3',10.8,6.4],['a4',9.4,-4.4],['a5',5.2,.1],['ball',3,.55],['screen',5.2,.75]],s:[{a1:[6.8,2.9],a5:[7.2,.5],ball:[6.8,3.45]},{a1:[8.8,4.1],a5:[11.5,.6],ball:[11.5,1.15]}]},
repick:{a:[['a1',3,0],['a2',10.6,-6.3],['a3',10.6,6.3],['a4',9.6,-4],['a5',5.3,.4],['ball',3,.6],['screen',5.3,.9]],s:[{a1:[5.8,2.8],a5:[6.3,2],ball:[5.8,3.4],screen:[6.3,1.6]},{a1:[8.9,-1.2],a5:[10.8,1],ball:[8.9,-.65]}]},
sideline:{a:[['a1',5.9,-7.35],['a2',4.9,-3],['a3',10.7,5.8],['a4',8.3,-2],['a5',11.5,1.4],['ball',5.9,-6.75]],s:[{a2:[6.8,-4.8],a1:[5.9,-6.4],ball:[6.8,-4.2]}]},
baseline:{a:[['a1',13.8,-2.4],['a2',10.4,-5.6],['a3',9,5.3],['a4',10.1,-1.7],['a5',10.1,1.7],['ball',13.5,-2.4]],s:[{a2:[12,-.9],a5:[11.8,2.8],a4:[9,-3.4],ball:[12,-.35]}]},
pressbreak:{full:true,a:[['a1',-13.8,0],['a2',-10.2,-5.6],['a3',-10.2,5.6],['a4',-4.2,0],['a5',5,-4.2],['ball',-13.2,0]],s:[{a1:[-11.8,0],a2:[-9,-5.2],a4:[-3.2,-1.3],ball:[-9,-4.65]},{a2:[-5,-5.5],a4:[0,-.7],a3:[-2,5.6],a5:[8,-3.8],ball:[0,-.15]}]},
transition:{full:true,a:[['a1',-9.5,0],['a2',-7.8,-5.7],['a3',-7.8,5.7],['a4',-11.5,-2],['a5',-11.5,2],['ball',-9.5,.55]],s:[{a1:[0,0],a2:[3,-6.1],a3:[3,6.1],a4:[-3,-2],a5:[-4,2],ball:[0,.55]},{a1:[7.3,0],a2:[11,-6.3],a3:[11,6.3],a4:[11.6,-1.2],a5:[5,3.4],ball:[11.6,-.65]}]},
packline:{def:true,a:[['d1',4.4,0],['d2',8.2,-3.6],['d3',8.2,3.6],['d4',10,-1.5],['d5',11.2,1.5],['ball',3,0]],s:[{d1:[6.9,-2.2],d2:[7.3,-4],d3:[9.3,1.8],d4:[10.5,-2.1],d5:[11.3,.8],ball:[5.9,-3.3]}]},
zone23:{def:true,a:[['d1',6,-2.4],['d2',6,2.4],['d3',11,-4.4],['d4',10.5,0],['d5',11,4.4],['ball',3,0]],s:[{d1:[6.5,-4],d2:[7.1,0],d3:[10.4,-5.8],d4:[10.7,-2.7],d5:[11.4,1.6],ball:[8.9,-6.1]}]},
zone131:{def:true,a:[['d1',4.2,0],['d2',8,-4.3],['d3',8,4.3],['d4',8.5,0],['d5',12,0],['ball',3,0]],s:[{d1:[5,-3.7],d2:[7,-5.7],d3:[9,1.6],d4:[8.5,-2],d5:[12,-2.7],ball:[5,-6.2]}]}};
function preset(k,id){const p=PRESETS[k];if(!p)return null;const type=p.full?'full':'half';let f=p.a.map(([piece,x,z])=>({id:id(),piece,...percent(x,z,type)})),frames=[f];for(const s of p.s){f=f.map(x=>s[x.piece]?{...x,...percent(...s[x.piece],type)}:{...x});frames.push(f);}const tactical=cleanTactical(null,frames.length);if(k==='pickroll'||k==='repick'){tactical.description=k==='pickroll'?'5 pose un écran sur le porteur 1, puis roule vers le panier. Les autres joueuses conservent le spacing.':'5 change l’angle du deuxième écran ; 1 lit la défense et choisit la pénétration ou la passe.';const find=(f,code)=>f.find(x=>x.piece===code);const mark=(i,kind,a,b,label='')=>{if(a&&b)tactical.steps[i].marks.push(cleanMark({id:id(),kind,x1:a.x,y1:a.y,x2:b.x,y2:b.y,label}));};for(let i=0;i<frames.length-1;i++){const f=frames[i],g=frames[i+1];mark(i,'dribble',find(f,'a1'),find(g,'a1'));mark(i,i?'roll':'screen',find(f,'a5'),find(g,'a5'),i?'Roll':'Pick');if(i===1)mark(i,'pass',find(f,'ball'),find(g,'ball'));tactical.steps[i].note=i?'Lire l’aide : passe au roll ou ressortir vers une joueuse libre.':'5 se place et fixe son écran ; 1 utilise l’écran, les autres gardent les espaces.';}tactical.steps[frames.length-1].note='Finir ou trouver la joueuse libre.';}return {type,mode:p.def?'defense':'attaque',frames,tactical};}
// Standard GIF89a; 9-bit literal LZW with a clear before dictionary growth.
function gifEncoder(w,h){if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>300000)throw Error('Dimensions GIF invalides');const u16=n=>[n&255,n>>8&255],pal=[];for(let r=0;r<6;r++)for(let g=0;g<6;g++)for(let b=0;b<6;b++)pal.push(r*51,g*51,b*51);for(let i=0;i<40;i++){const v=Math.round(i*255/39);pal.push(v,v,v);}
 const chunks=[Uint8Array.from([71,73,70,56,57,97,...u16(w),...u16(h),247,0,0,...pal,33,255,11,78,69,84,83,67,65,80,69,50,46,48,3,1,0,0,0])];let count=0;
 function add(rgba,delay){if(rgba.length!==w*h*4||count>=140)throw Error('Animation trop volumineuse');count++;delay=clamp(Math.round(delay),2,6000);chunks.push(Uint8Array.from([33,249,4,0,...u16(delay),0,0,44,0,0,0,0,...u16(w),...u16(h),0,8]));const bytes=new Uint8Array(Math.ceil((w*h+Math.ceil(w*h/240)+2)*9/8)+3);let k=0,acc=0,bits=0;const code=n=>{acc|=n<<bits;bits+=9;while(bits>=8){bytes[k++]=acc&255;acc>>=8;bits-=8;}};for(let p=0;p<w*h;p++){if(p%240===0)code(256);let i=p*4,r=rgba[i],g=rgba[i+1],b=rgba[i+2];code(Math.max(r,g,b)-Math.min(r,g,b)<18?216+Math.round((r+g+b)/3*39/255):Math.round(r/51)*36+Math.round(g/51)*6+Math.round(b/51));}code(257);if(bits)bytes[k++]=acc&255;const blocks=new Uint8Array(k+Math.ceil(k/255)+1);let pos=0;for(let i=0;i<k;i+=255){const len=Math.min(255,k-i);blocks[pos++]=len;blocks.set(bytes.subarray(i,i+len),pos);pos+=len;}blocks[pos]=0;chunks.push(blocks);}
 return {add,finish(){if(!count)throw Error('Aucune image');return new Blob([...chunks,Uint8Array.of(59)],{type:'image/gif'});}};}
const api=Object.freeze({defs,definition,colors,bounds,point,percent,geometry,camera,defaultCamera,interpolate,movements,background,draw,svgMarkup,hit,preset,gifEncoder,markKinds,cleanMark,cleanTactical,markShape});root.CoachTactical3D=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
