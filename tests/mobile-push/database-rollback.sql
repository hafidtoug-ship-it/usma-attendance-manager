do $test$
declare u uuid; u2 uuid; s uuid; s2 uuid; club uuid; team uuid; fc uuid; ft uuid; pl uuid;
 token text:=repeat('b',64); d1 uuid; d2 uuid; sid uuid:=gen_random_uuid(); pid uuid:=gen_random_uuid(); j jsonb; job jsonb; n integer; day_local date:=(now() at time zone 'Africa/Algiers')::date;
 ep1 text:='https://fcm.googleapis.com/wp/coachpro-rollback-test-a'; ep2 text:='https://fcm.googleapis.com/wp/coachpro-rollback-test-b';
begin
 select p.auth_user_id,p.id,a.id,p.club_id,tm.team_id into u,pl,s,club,team
 from public.players p join public.team_members tm on tm.player_id=p.id join auth.sessions a on a.user_id=p.auth_user_id
 where p.is_active and tm.member_role='player' and (a.not_after is null or a.not_after>now()) limit 1;
 select p.auth_user_id,a.id into u2,s2 from public.players p join public.team_members tm on tm.player_id=p.id join auth.sessions a on a.user_id=p.auth_user_id
 where p.is_active and p.auth_user_id<>u and tm.team_id=team and p.club_id=club and (a.not_after is null or a.not_after>now()) limit 1;
 select t.club_id,t.id into fc,ft from public.teams t where t.club_id<>club limit 1;
 if u is null or u2 is null or ft is null then raise exception 'Test scope fixtures unavailable'; end if;
 begin
  update coachpro_push_private.settings set enabled=true where singleton=true;
  insert into coachpro_push_private.run_tokens(digest,expires_at) values(extensions.digest(token,'sha256'),now()+interval '4 minutes');
  perform set_config('request.jwt.claim.sub',u::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'session_id',s,'role','authenticated')::text,true);
  set local role authenticated;
  j:=public.coachpro_push_device('register',club,team,ep1,repeat('A',87),repeat('A',22),'Africa/Algiers');
  if j->>'active'<>'true' then raise exception 'Registration failed %',j; end if;
  begin
   perform public.coachpro_push_device('register',fc,ft,ep1,repeat('A',87),repeat('A',22),'Africa/Algiers');
   raise exception 'Cross-club registration allowed';
  exception when insufficient_privilege then null; end;
  begin
   perform public.coachpro_push_worker_keys(token);
   raise exception 'Account can read VAPID keys';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',u2::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u2,'session_id',s2,'role','authenticated')::text,true);
  if public.coachpro_push_device('status',club,team,ep1)->>'active'<>'false' then raise exception 'Device visible to another account'; end if;
  begin
   perform public.coachpro_push_device('register',club,team,ep1,repeat('B',87),repeat('B',22),'Africa/Algiers');
   raise exception 'Endpoint takeover without keys';
  exception when insufficient_privilege then null; end;
  j:=public.coachpro_push_device('register',club,team,ep2,repeat('A',87),repeat('A',22),'Africa/Algiers');
  if j->>'active'<>'true' then raise exception 'Second registration failed'; end if;
  reset role;
  select id into d1 from coachpro_push_private.devices where endpoint=ep1;
  select id into d2 from coachpro_push_private.devices where endpoint=ep2;
  -- New session after subscription; both players receive a distinct personal device job.
  insert into public.sessions(id,club_id,team_id,session_type,session_date,session_time,created_by)
   values(sid,club,team,'TEST PUSH ROLLBACK',day_local+1,'18:00',u);
  set local role service_role;
  if not public.coachpro_push_worker_start(token) then raise exception 'First dispatch proof rejected'; end if;
  if public.coachpro_push_worker_start(token) then raise exception 'Dispatch proof replay allowed'; end if;
  j:=public.coachpro_push_worker_batch(token);
  select count(*) into n from jsonb_array_elements(j) x where x->>'id' in (d1::text,d2::text);
  if n<>2 then raise exception 'Expected two test claims, got %',n; end if;
  for job in select x from jsonb_array_elements(j) x where x->>'id' in (d1::text,d2::text)
  loop
   if job ? 'notice_key' or job ? 'title' or job ? 'user_id' then raise exception 'Private content leaked to worker'; end if;
   if not public.coachpro_push_worker_finish(token,(job->>'id')::uuid,(job->>'lease')::uuid,201) then raise exception 'Finish rejected'; end if;
   if public.coachpro_push_worker_finish(token,(job->>'id')::uuid,(job->>'lease')::uuid,201) then raise exception 'Lease replay accepted'; end if;
  end loop;
  reset role;
  update coachpro_push_private.devices set next_check=now() where id in (d1,d2);
  set local role service_role;
  j:=public.coachpro_push_worker_batch(token);
  if exists(select 1 from jsonb_array_elements(j) x where x->>'id' in (d1::text,d2::text)) then raise exception 'Duplicate reminder claimed'; end if;
  reset role;
  -- Session takeover/expiration: invalidate one temporary binding, not the real session.
  update coachpro_push_private.devices set session_id=gen_random_uuid(),next_check=now() where id=d1;
  set local role service_role;
  j:=public.coachpro_push_worker_batch(token);
  reset role;
  if (select active from coachpro_push_private.devices where id=d1) then raise exception 'Expired session still active'; end if;
  perform set_config('request.jwt.claim.sub',u2::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u2,'session_id',s2,'role','authenticated')::text,true);
  set local role authenticated;
  j:=public.coachpro_push_device('disable',club,team,ep2);
  if j->>'active'<>'false' then raise exception 'Disable failed'; end if;
  reset role;
  raise exception using errcode='PT001',message='rollback all fixtures';
 exception when sqlstate 'PT001' then raise notice 'PASS: signup, key access, club scope, separate accounts, replay, no private payload, duplicate suppression, logout, disable; rollback.';
 end;
end
$test$;
