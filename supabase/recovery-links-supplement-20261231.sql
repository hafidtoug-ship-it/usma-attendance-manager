create or replace function coachpro_audit_private.capture_recovery_links()
returns jsonb language plpgsql security invoker set search_path='' as $$
declare c record; p jsonb; h text; key text; saved int:=0; reused int:=0; used bigint;
begin
 if current_user<>'postgres' then raise exception 'Operator only' using errcode='42501';end if;
 if not pg_try_advisory_xact_lock(618394773123::bigint) then return jsonb_build_object('busy',true);end if;
 select coalesce(sum(octet_length(payload::text)),0) into used from coachpro_audit_private.repair_snapshots where operation like 'recovery_links_%';
 for c in select id from public.clubs order by id loop
  with ts as (select * from public.teams where club_id=c.id),
  ps as (select * from public.players where club_id=c.id),
  cm as (select * from public.club_members where club_id=c.id),
  tm as (select x.* from public.team_members x join ts on ts.id=x.team_id),
  ids as (select user_id as id from cm union select user_id from tm where user_id is not null union select auth_user_id from ps where auth_user_id is not null)
  select jsonb_build_object('version',1,'club_id',c.id,'sources',jsonb_build_object(
   'club',(select jsonb_agg(to_jsonb(x)) from public.clubs x where x.id=c.id),
   'teams',coalesce((select jsonb_agg(to_jsonb(x) order by id) from ts x),'[]'),
   'players_full',coalesce((select jsonb_agg(to_jsonb(x) order by id) from ps x),'[]'),
   'club_members',coalesce((select jsonb_agg(to_jsonb(x) order by id) from cm x),'[]'),
   'team_members',coalesce((select jsonb_agg(to_jsonb(x) order by id) from tm x),'[]'),
   'profiles',coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from public.profiles x join ids on ids.id=x.id),'[]'),
   'comm_posts_full',coalesce((select jsonb_agg(to_jsonb(x) order by id) from public.coachpro_comm_posts x where x.club_id=c.id),'[]'),
   'workspace_full',coalesce((select jsonb_agg(to_jsonb(x) order by id) from public.coachpro_workspace x where x.club_id=c.id),'[]')
  )) into p;
  h:=encode(sha256(convert_to(p::text,'UTF8')),'hex');key:='recovery_links_'||c.id::text||'_'||h;
  if exists(select 1 from coachpro_audit_private.repair_snapshots where operation=key and sha256=h and encode(sha256(convert_to(payload::text,'UTF8')),'hex')=h) then reused:=reused+1;continue;end if;
  if used+octet_length(p::text)>8000000 then raise exception 'Protected recovery-link archive capacity reached; no archive deleted';end if;
  insert into coachpro_audit_private.repair_snapshots(operation,payload,sha256) values(key,p,h);used:=used+octet_length(p::text);saved:=saved+1;
 end loop;
 return jsonb_build_object('saved',saved,'reused',reused,'bytes',used);
end $$;
revoke all on function coachpro_audit_private.capture_recovery_links() from public,anon,authenticated;
