-- Only temporary Test-club fixtures, every write rolled back.
begin;
select set_config('test.rec.coach',(select tm.user_id::text from public.team_members tm join public.teams t on t.id=tm.team_id join public.clubs c on c.id=t.club_id where c.slug='test' and tm.member_role='coach' limit 1),true),
set_config('test.rec.usma',(select c.id::text from public.clubs c where c.slug='usma'),true),
set_config('test.rec.usma_team',(select t.id::text from public.teams t join public.clubs c on c.id=t.club_id where c.slug='usma' limit 1),true);
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('test.rec.coach'),true);
do $$
declare c uuid;t uuid;p uuid;sid uuid;mid uuid;new_s uuid:=gen_random_uuid();new_m uuid:=gen_random_uuid();new_a uuid:=gen_random_uuid();new_stat uuid:=gen_random_uuid();aid uuid;payload jsonb;src jsonb;r jsonb;r2 jsonb;existing_session jsonb;existing_match jsonb;blocked boolean;
begin
 select cl.id,tt.id into strict c,t from public.clubs cl join public.teams tt on tt.club_id=cl.id where cl.slug='test';
 r:=public.coachpro_create_team_player(c,t,'audit-recovery-'||gen_random_uuid()::text,98,'AUDIT TEMPORAIRE RECUPERATION','Pivot',null,'AUDIT-'||substr(gen_random_uuid()::text,1,8),true);p:=(r->>'id')::uuid;
 insert into public.sessions(session_date,session_type,club_id,team_id,created_by,session_time) values('2034-01-01','AUDIT RECUPERATION EXISTANT',c,t,auth.uid(),'09:00') returning id into sid;
 insert into public.matches(match_name,match_date,club_id,team_id,created_by) values('AUDIT RECUPERATION EXISTANT','2034-01-01',c,t,auth.uid()) returning id into mid;
 select to_jsonb(x) into existing_session from public.sessions x where x.id=sid;
 select to_jsonb(x) into existing_match from public.matches x where x.id=mid;
 src:=jsonb_build_object(
 'sessions',jsonb_build_array(existing_session,existing_session||jsonb_build_object('id',new_s,'session_date','2034-01-02')),
 'matches',jsonb_build_array(existing_match,existing_match||jsonb_build_object('id',new_m,'match_date','2034-01-02')),
 'attendance',jsonb_build_array(to_jsonb(jsonb_populate_record(null::public.attendance,jsonb_build_object('id',new_a,'session_id',sid,'player_id',p,'club_id',c,'status','present','minutes_late',0,'created_at',now())))),
 'match_player_stats',jsonb_build_array(to_jsonb(jsonb_populate_record(null::public.match_player_stats,jsonb_build_object('id',new_stat,'match_id',mid,'player_id',p,'club_id',c,'points',6,'fouls',0,'rebounds',0,'assists',0,'steals',0,'turnovers',0,'updated_by',auth.uid(),'created_at',now(),'participation_status','played')))));
 payload:=jsonb_build_object('version',1,'club_id',c,'team_id',t,'owner_id',auth.uid(),'sources',src);
 insert into public.coachpro_backups(club_id,team_id,owner_id,label,kind,payload,counts,size_bytes,fingerprint) values(c,t,auth.uid(),'AUDIT fixture rollback','manual',payload,'{}',octet_length(payload::text),encode(sha256(convert_to(payload::text,'UTF8')),'hex')) returning id into aid;
 r:=public.coachpro_restore_sport_rows(c,t,aid,false,null);
 assert (r->>'recoverable')::int=4,'four missing rows';
 assert not exists(select 1 from public.sessions where id=new_s),'simulation changed data';
 begin perform public.coachpro_restore_sport_rows(c,t,aid,true,'invalid');raise exception 'Stale preview accepted';exception when serialization_failure then null;end;
 r2:=public.coachpro_restore_sport_rows(c,t,aid,true,r->>'expected');
 assert (r2->>'applied')::boolean and r2->>'safety_id' is not null,'safe restore';
 assert (select to_jsonb(x) from public.sessions x where id=sid)=existing_session,'existing session modified';
 assert (select to_jsonb(x) from public.matches x where id=mid)=existing_match,'existing match modified';
 assert (select count(*) from public.sessions where id=new_s)=1,'session missing';
 assert (select count(*) from public.matches where id=new_m)=1,'match missing';
 assert (select count(*) from public.attendance where id=new_a and status='present')=1,'attendance missing';
 assert (select count(*) from public.match_player_stats where id=new_stat and points=6)=1,'stats missing';
 r:=public.coachpro_restore_sport_rows(c,t,aid,false,null);assert (r->>'recoverable')::int=0,'duplicate replay';
 begin perform public.coachpro_restore_sport_rows(current_setting('test.rec.usma')::uuid,current_setting('test.rec.usma_team')::uuid,aid,false,null);raise exception 'Cross-club accepted';exception when insufficient_privilege then null;end;
end $$;
reset role;
rollback;
