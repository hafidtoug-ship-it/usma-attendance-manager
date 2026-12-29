const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('Medical coordination opened to responsible staff without lifting other role limits',()=>{
 const h=fs.readFileSync('index.html','utf8'),s=fs.readFileSync('supabase/medical-manager-rights.sql','utf8');
 assert(!h.includes("if(view==='medical'&&estResponsableEquipe()&&!estKine())"));
 assert(h.includes("const interditsResponsable = ['admin', 'donnees', 'staffcenter', 'commcenter', 'notifications', 'offline'];"));
 assert(h.includes("estResponsableEquipe()?medicalRpc('status'"));
 assert(h.includes("openMedical:medical===null?null:new Set(medical.filter(m=>memberSet.has(m.id)&&m.open_count>0)"));
 assert(s.includes('coach:=public.can_manage_team(tm);'));
 assert(s.includes("if not k then raise exception 'Action réservée au kinésithérapeute désigné'"));
 assert(s.includes("if k then"));
 assert(!s.includes('grant select'));
});
