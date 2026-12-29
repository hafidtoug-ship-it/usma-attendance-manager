do $test$
declare u uuid; pclub uuid; pteam uuid; other_club uuid; other_team uuid; coach uuid; d date:=(now() at time zone 'UTC')::date; fixture_id uuid:=gen_random_uuid(); staff_id uuid:=gen_random_uuid(); ret jsonb; cal_id uuid;
begin
 select p.auth_user_id,p.club_id,tm.team_id into u,pclub,pteam from public.players p join public.team_members tm on tm.player_id=p.id
 join public.teams t on t.id=tm.team_id and t.club_id=p.club_id join public.clubs c on c.id=t.club_id
 where p.is_active and p.auth_user_id is not null and tm.member_role='player' and t.is_active and c.is_active limit 1;
 select a.user_id into coach from public.team_members a where a.team_id=pteam and a.member_role='coach' and a.user_id is not null limit 1;
 if coach is null then select a.user_id into coach from public.club_members a where a.club_id=pclub and a.member_role='club_admin' limit 1; end if;
 select t.club_id,t.id into other_club,other_team from public.teams t where t.club_id<>pclub limit 1;
 if u is null or coach is null or other_team is null then raise exception 'Missing permission test fixtures'; end if;
 begin
  insert into public.sessions(id,club_id,team_id,session_type,session_date,session_time,session_location,schedule_note,created_by) values
   (fixture_id,pclub,pteam,'TEST OFFLINE séance',d+1,'18:30','Salle fictive','PRIVATE DO NOT EXPORT',coach),
   (staff_id,pclub,pteam,'TEST OFFLINE Réunion staff',d+1,'19:00','Salle fictive','PRIVATE STAFF NOTE',coach);
  select w.id into cal_id from public.coachpro_workspace w where w.club_id=pclub and w.team_id=pteam and w.workspace_key='calendrier' order by w.updated_at desc,w.id desc limit 1;
  if cal_id is null then
   insert into public.coachpro_workspace(club_id,team_id,owner_id,workspace_key,workspace_data) values(pclub,pteam,coach,'calendrier','{"calendrier":[]}'::jsonb) returning id into cal_id;
  end if;
  update public.coachpro_workspace set workspace_data=jsonb_set(workspace_data,'{calendrier}',coalesce(workspace_data->'calendrier','[]'::jsonb)||jsonb_build_array(
   jsonb_build_object('date',(d+2)::text,'adv','TEST OFFLINE adversaire','lieu','Salle fictive','nous','','eux','','private_note','PRIVATE MATCH NOTE'),
   jsonb_build_object('date',(d+3)::text,'adv','TEST OFFLINE match joué','lieu','Salle fictive','nous','50','eux','40')
  ),true) where id=cal_id;
  perform set_config('request.jwt.claim.sub',u::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated')::text,true);
  set local role authenticated;
  ret:=public.coachpro_offline_schedule(pclub,pteam,d);
  if ret->>'owner'<>u::text or ret->>'role'<>'player' or ret->>'club'<>pclub::text or ret->>'team'<>pteam::text then raise exception 'Incorrect scope'; end if;
  if not exists(select 1 from jsonb_array_elements(ret->'sessions') s where s->>'title'='TEST OFFLINE séance' and s->>'time'='18:30') then raise exception 'Session missing'; end if;
  if not exists(select 1 from jsonb_array_elements(ret->'matches') m where m->>'opponent'='TEST OFFLINE adversaire') or exists(select 1 from jsonb_array_elements(ret->'matches') m where m->>'opponent'='TEST OFFLINE match joué') then raise exception 'Upcoming match filter incorrect'; end if;
  if ret::text like '%PRIVATE%' or ret::text like '%Réunion staff%' or ret ? 'players' or ret ? 'attendance' then raise exception 'Private data leakage'; end if;
  if (ret->>'expires_at')::bigint-(ret->>'created_at')::bigint<>86400000 then raise exception 'Expiry mismatch'; end if;
  begin perform public.coachpro_offline_schedule(other_club,other_team,d); raise exception 'Cross-club data permitted';
  exception when insufficient_privilege then null; end;
  begin perform public.coachpro_offline_schedule(pclub,other_team,d); raise exception 'Club/team mismatch permitted';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',coach::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',coach,'role','authenticated')::text,true);
  ret:=public.coachpro_offline_schedule(pclub,pteam,d);
  if ret->>'role'<>'staff' or not exists(select 1 from jsonb_array_elements(ret->'sessions') s where s->>'title'='TEST OFFLINE Réunion staff') then raise exception 'Coach scope incorrect'; end if;
  if ret::text like '%PRIVATE%' then raise exception 'Private notes leaked'; end if;
  reset role;
  set local role anon;
  begin perform public.coachpro_offline_schedule(pclub,pteam,d); raise exception 'Anonymous access allowed';
  exception when insufficient_privilege then null; end;
  reset role;
  raise exception using errcode='PT001',message='rollback all fixtures';
 exception when sqlstate 'PT001' then raise notice 'PASS: player/coach scope, no private notes, cross-club rejection, anonymous rejection, expiry; rolled back';
 end;
end
$test$;