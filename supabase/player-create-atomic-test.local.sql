-- All test writes rolled back. Set test configuration while privileged, then execute as authenticated users.
begin;
select set_config('test.player.club',c.id::text,true),set_config('test.player.team',t.id::text,true)
from public.clubs c join public.teams t on t.club_id=c.id where c.slug='usma' limit 1;
select set_config('test.player.number',(select min(n)::text from generate_series(0,99)n where not exists(select 1 from public.players p where p.club_id=current_setting('test.player.club')::uuid and p.player_number=n)),true);
select set_config('test.player.admin',(select user_id::text from public.platform_admins limit 1),true);
select set_config('test.player.testclub',c.id::text,true),set_config('test.player.testteam',t.id::text,true),set_config('test.player.coach',tm.user_id::text,true)
from public.clubs c join public.teams t on t.club_id=c.id join public.team_members tm on tm.team_id=t.id and tm.member_role='coach' where lower(c.name)='test' limit 1;
select set_config('test.player.player',(select auth_user_id::text from public.players where auth_user_id is not null limit 1),true);
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('test.player.admin'),true);
do $$
declare c uuid:=current_setting('test.player.club')::uuid; t uuid:=current_setting('test.player.team')::uuid; n integer:=current_setting('test.player.number')::integer; r jsonb; r2 jsonb; p uuid;
begin
  -- Reproduce the old operation with a readback.
  begin
    insert into public.players(club_id,player_number,full_name) values(c,n,'TEST TEMPORAIRE RLS') returning id into p;
    raise exception 'Old insert unexpectedly passed';
  exception when insufficient_privilege then null; end;
  r:=public.coachpro_create_team_player(c,t,'test-temp-admin-2026',n,'TEST TEMPORAIRE ADMIN','Pivot',null,'TEMP-00001',true);
  assert (r->>'created')::boolean, 'admin creation';
  p:=(r->>'id')::uuid;
  assert (select count(*) from public.players where id=p and license_number='TEMP-00001')=1,'saved license';
  assert (select count(*) from public.team_members where player_id=p and team_id=t)=1,'membership';
  r2:=public.coachpro_create_team_player(c,t,'test-temp-admin-2026',n,'TEST TEMPORAIRE ADMIN','Pivot',null,'TEMP-00001',true);
  assert r2->>'id'=r->>'id' and not (r2->>'created')::boolean,'idempotent';
  begin perform public.coachpro_create_team_player(c,t,'test-temp-duplicate',n,'TEST DOUBLON','Pivot',null,null,true);raise exception 'duplicate accepted';exception when unique_violation then null;end;
  assert (select count(*) from public.players where club_id=c and player_number=n)=1,'no duplicate';
end $$;
select set_config('request.jwt.claim.sub',current_setting('test.player.coach'),true);
do $$
declare c uuid:=current_setting('test.player.testclub')::uuid; t uuid:=current_setting('test.player.testteam')::uuid; r jsonb;
begin
  r:=public.coachpro_create_team_player(c,t,'test-temp-coach-2026',0,'TEST TEMPORAIRE COACH','Pivot',null,'TEMP-00002',true);
  assert (r->>'created')::boolean,'coach creation';
  assert (select count(*) from public.team_members where player_id=(r->>'id')::uuid and team_id=t)=1,'coach membership';
  begin perform public.coachpro_create_team_player(current_setting('test.player.club')::uuid,current_setting('test.player.team')::uuid,'test-temp-cross-club',0,'TEST INTERDIT','Pivot',null,null,true);raise exception 'Cross club permitted';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub',current_setting('test.player.player'),true);
do $$ begin
  begin perform public.coachpro_create_team_player(current_setting('test.player.club')::uuid,current_setting('test.player.team')::uuid,'test-temp-player-denied',0,'TEST INTERDIT','Pivot',null,null,true);raise exception 'Player permitted';exception when insufficient_privilege then null;end;
end $$;
reset role;
select 'admin, coach, replay, licence, duplicate, isolation and player deny OK' as result;
rollback;
