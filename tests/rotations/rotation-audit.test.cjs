const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const ids=Array.from({length:13},(_,i)=>'00000000-0000-0000-0000-'+String(i+1).padStart(12,'0')),roster=ids.map((id,i)=>({id,name:'P'+i,number:String(i)})),start=ids.slice(0,5),base={version:1,matchId:ids[12],date:'2026-12-01',opponent:'Test',roster};
const cx=vm.createContext({ldUuid:x=>typeof x==='string'&&x.length===36,planProDateOk:x=>/^\d{4}-\d{2}-\d{2}$/.test(x)});
vm.runInContext(part('function rtDuration','function rtRow')+part('function rtAggregate','function rtSet')+part('const LM_LABEL=','function lmEmpty')+part('function lmStats','function lmEventLabel'),cx);
test('rotation time sums exactly five player seconds per covered second; overtime 5 minutes',()=>{
 const phase={count:5,periods:[{q:1,start,events:[{at:180,out:ids[0],in:ids[5]}],until:600},{q:5,start,events:[],until:300}],ended:false};
 const d=cx.rtClean({...base,plan:{count:4,periods:[],ended:false},actual:phase,notes:''}),a=cx.rtAggregate(d,'actual');assert.equal(a.total,900);assert.equal([...a.minutes.values()].reduce((a,b)=>a+b,0),4500);assert.equal(a.minutes.get(ids[0]),480);assert.equal(a.minutes.get(ids[5]),420);assert.equal(a.complete,false);assert.equal(cx.rtValue(a,ids[7]),null);assert.equal(cx.rtReadClock('05:00',5),0);assert.throws(()=>cx.rtReadClock('06:00',5));
});
test('invalid duplicate lineup and bench substitution are rejected',()=>{
 const q={q:1,start,events:[{at:100,out:ids[6],in:ids[5]}],until:200};assert.throws(()=>cx.rtPeriodClean(q,1,new Set(ids)));assert.throws(()=>cx.rtFive([ids[0],ids[0],ids[1],ids[2],ids[3]],new Set(ids)));
});
test('live journal score, playing minutes and plus/minus ignore voided action',()=>{
 const periods=[{q:1,start,elapsed:300,closed:false,possComplete:false,events:[{type:'m3',at:30,player:ids[0],voided:false},{type:'a2',at:60,voided:false},{type:'m2',at:90,player:ids[0],voided:true},{type:'sub',at:120,out:ids[0],in:ids[5],voided:false},{type:'m2',at:200,player:ids[5],voided:false}]}];const d=cx.lmClean({...base,periods,finished:false});const t=cx.lmStats(d);assert.equal(t.score.f,5);assert.equal(t.score.a,2);assert.equal(t.players.reduce((n,x)=>n+x.seconds,0),1500);assert.equal(t.players.find(x=>x.id===ids[0]).pts,3);assert.equal(t.players.find(x=>x.id===ids[5]).seconds,180);assert.equal(t.off,null);assert.equal(t.def,null);
 assert.throws(()=>cx.lmClean({...base,periods:[{...periods[0],events:[{type:'m2',at:20,player:ids[5],voided:false}]}],finished:false}));
});
