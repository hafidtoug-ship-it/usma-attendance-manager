const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const source=part('const STATUTS = [','function majPresents(')+part('function attendanceSessionTarget(','async function syncEnregistrerFeuille(')+part('function attendanceDayRecords(','function attendanceRoster(')+part('const ORDRE_STATUTS = [','function couleurTaux(');
const cx=vm.createContext({db:{presences:[]},pct:(a,b)=>b?Math.round(a/b*1000)/10:0,ldUuid:s=>/^[0-9a-f-]{36}$/i.test(s)});
vm.runInContext(source,cx);
const uuid1='00000000-0000-4000-8000-000000000001',uuid2='00000000-0000-4000-8000-000000000002',uuid3='00000000-0000-4000-8000-000000000003';
const day=[{id:uuid1,session_time:'09:00:00',session_type:'Technique'},{id:uuid2,session_time:'17:00:00',session_type:'Tactique'}];
test('new player not retroactively absent; historical denominator tracks actual data',()=>{
 cx.db.presences=[{statuts:{old:'present'}},{statuts:{old:'retard',new:'present'}},{statuts:{old:'injustifiee'}}];
 const c=cx.compteAssiduite('new');assert.equal(c.total,1);assert.equal(c.injustifiee,0);assert.equal(c.taux,100);
 const a=cx.attendanceSummary(cx.db.presences[0]);assert.equal(a.total,1);assert.equal(a.presence,1);
 assert.equal(cx.statutDe(cx.db.presences[0],'new'),'non_renseigne');
 assert.equal(cx.attendanceRate(0,0),'—');
});
test('legacy present-only migration never invents absences and unknown values are ignored',()=>{
 const row={presents:['old','old']};assert.equal(cx.attendanceSummary(row).total,1);
 cx.assurerStatuts(row);assert.equal(cx.statutDe(row,'new'),'non_renseigne');assert.deepEqual(Object.keys(row.statuts),['old']);
 const other={statuts:{old:'unknown',late:'retard',injured:'blessee'}};
 assert.equal(cx.attendanceSummary(other).total,2);assert.equal(cx.attendanceSummary(other).presence,1);
});
test('two sessions on same day remain separately selectable in hour order',()=>{
 let rows=[{id:uuid2,date:'2026-12-30',sessionTime:'17:00'}, {id:uuid1,date:'2026-12-30',sessionTime:'09:00'},{id:uuid3,date:'2026-12-31',sessionTime:''}];
 assert.deepEqual(Array.from(cx.attendanceDayRecords(rows,'2026-12-30'),x=>x.id),[uuid1,uuid2]);assert.equal(rows.length,3);
 assert.match(html,/id="presSession"/);assert.doesNotMatch(html,/db\.presences\s*=\s*db\.presences\.filter\(p\s*=>\s*p\.date/);
});
test('known session identity never updates first or wrong session',()=>{
 assert.equal(cx.attendanceSessionTarget(day,{sessionId:uuid2,sessionTime:'18:00',label:'Tactique'}).existing.id,uuid2);
 assert.throws(()=>cx.attendanceSessionTarget(day,{sessionId:uuid3,sessionTime:'17:00',label:'Tactique'}),/introuvable/);
 assert.throws(()=>cx.attendanceSessionTarget(day,{sessionId:uuid1,sessionTime:'17:00',label:'Tactique'}),/autre séance/);
});
test('new session UUID is idempotent and cannot overwrite an existing unrelated session',()=>{
 assert.equal(cx.attendanceSessionTarget(day,{clientId:uuid3,sessionTime:'12:00',label:'Physique'}).existing,null);
 assert.equal(cx.attendanceSessionTarget(day,{clientId:uuid2,sessionTime:'17:00',label:'Tactique'}).existing.id,uuid2);
 assert.throws(()=>cx.attendanceSessionTarget(day,{clientId:uuid3,sessionTime:'17:00',label:'Tactique'}),/déjà existante/);
});
test('legacy replay requires exactly matching tuple or an empty date, fails on ambiguity',()=>{
 assert.equal(cx.attendanceSessionTarget(day,{sessionTime:'17:00',label:'Tactique'}).existing.id,uuid2);
 assert.throws(()=>cx.attendanceSessionTarget(day,{sessionTime:'',label:''}),/ambiguë/);
 assert.throws(()=>cx.attendanceSessionTarget([...day,{...day[1],id:uuid3}],{sessionTime:'17:00',label:'Tactique'}),/ambiguë/);
 assert.equal(cx.attendanceSessionTarget([],{sessionTime:'17:00',label:'Tactique'}).existing,null);
});
test('history has non-destructive open action; file inputs and dropdowns do not change attendance status',()=>{
 assert.match(html,/data-open-presence-session/);
 assert.doesNotMatch(html,/data-delete-presence-session/);
 assert.match(html,/!explicit&&e\.target\.closest\('button,select,input,a,label'\)/);
});
test('examined absence maps distinctly in loader and outgoing records',()=>{
 assert.match(html,/absent_under_review:'examinee'/);
 assert.match(html,/examinee: 'absent_under_review'/);
 assert.match(html,/absent_under_review:\['Absence examinée','warn'\]/);
});
