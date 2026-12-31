-- Additive, caller-RLS-protected missing-row recovery. Does not modify data
-- during deployment. Never updates/deletes an existing sports row.
create function public.coachpro_restore_sport_rows(p_club uuid,p_team uuid,p_backup uuid,p_apply boolean default false,p_expected text default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare u uuid:=auth.uid(); src jsonb; candidates jsonb:='{}'; summary jsonb:='{}'; rows jsonb; k text; n int; total int:=0; fingerprint text; safety jsonb; actual jsonb;
begin
 if u is null or p_club is null or p_team is null or not public.can_manage_club_records(p_club,p_team) or not public.coachpro_tactical_scope(p_club,p_team) then raise exception 'Accès récupération refusé' using errcode='42501';end if;
 select b.payload->'sources' into src from public.coachpro_backups b where b.id=p_backup and b.owner_id=u and b.club_id=p_club and b.team_id=p_team and b.fingerprint=encode(sha256(convert_to(b.payload::text,'UTF8')),'hex');
 if src is null then raise exception 'Archive inaccessible ou empreinte invalide';end if;
 -- Restore parent records of this exact author first. Children are eligible only
 -- when their parent and player are currently present and permitted by RLS.
 select coalesce(jsonb_agg(to_jsonb(x) order by x.id),'[]') into rows from jsonb_populate_recordset(null::public.sessions,coalesce(src->'sessions','[]')) x
 where x.club_id=p_club and x.team_id=p_team and x.created_by=u and x.id is not null
 and not exists(select 1 from public.sessions s where s.id=x.id or (s.club_id=p_club and s.team_id=p_team and s.session_date=x.session_date and s.session_time is not distinct from x.session_time and s.session_type is not distinct from x.session_type));
 candidates:=candidates||jsonb_build_object('sessions',rows);
 select coalesce(jsonb_agg(to_jsonb(x) order by x.id),'[]') into rows from jsonb_populate_recordset(null::public.matches,coalesce(src->'matches','[]')) x
 where x.club_id=p_club and x.team_id=p_team and x.created_by=u and x.id is not null
 and not exists(select 1 from public.matches m where m.id=x.id or (m.team_id=p_team and m.match_date=x.match_date and m.match_name=x.match_name));
 candidates:=candidates||jsonb_build_object('matches',rows);
 select coalesce(jsonb_agg(to_jsonb(x) order by x.id),'[]') into rows from jsonb_populate_recordset(null::public.attendance,coalesce(src->'attendance','[]')) x
 where x.club_id=p_club and x.id is not null and exists(select 1 from public.sessions s where s.id=x.session_id and s.club_id=p_club and s.team_id=p_team)
 and exists(select 1 from public.players p where p.id=x.player_id and p.club_id=p_club)
 and public.can_manage_attendance(x.session_id,x.player_id,p_club)
 and not exists(select 1 from public.attendance a where a.id=x.id or (a.session_id=x.session_id and a.player_id=x.player_id));
 candidates:=candidates||jsonb_build_object('attendance',rows);
 select coalesce(jsonb_agg(to_jsonb(x) order by x.id),'[]') into rows from jsonb_populate_recordset(null::public.match_player_stats,coalesce(src->'match_player_stats','[]')) x
 where x.club_id=p_club and x.id is not null and exists(select 1 from public.matches m where m.id=x.match_id and m.club_id=p_club and m.team_id=p_team)
 and exists(select 1 from public.players p where p.id=x.player_id and p.club_id=p_club)
 and public.can_manage_match_player_stat(x.match_id,x.player_id)
 and not exists(select 1 from public.match_player_stats a where a.id=x.id or (a.match_id=x.match_id and a.player_id=x.player_id));
 candidates:=candidates||jsonb_build_object('match_player_stats',rows);
 foreach k in array array['sessions','matches','attendance','match_player_stats'] loop
  n:=jsonb_array_length(candidates->k);total:=total+n;
  if exists(select 1 from jsonb_array_elements(candidates->k) e group by e->>'id' having count(*)>1) then raise exception 'Identifiants en double dans l archive';end if;
  summary:=summary||jsonb_build_object(k,jsonb_build_object('archived',jsonb_array_length(coalesce(src->k,'[]')),'recoverable',n,'kept_or_blocked',jsonb_array_length(coalesce(src->k,'[]'))-n));
 end loop;
 fingerprint:=encode(sha256(convert_to(candidates::text,'UTF8')),'hex');
 if p_apply is true then
  if p_expected is distinct from fingerprint then raise exception 'Simulation périmée : relance le contrôle' using errcode='40001';end if;
  if total>0 then
   safety:=public.coachpro_create_backup(p_club,p_team,'Sécurité avant récupération sportive','before_restore');
   -- Plain INSERT: any race, RLS error, or unique constraint failure rolls back
   -- the entire operation including the safety archive. Exact row check catches triggers.
   with ins as (insert into public.sessions select * from jsonb_populate_recordset(null::public.sessions,candidates->'sessions') returning *) select coalesce(jsonb_agg(to_jsonb(ins) order by id),'[]') into actual from ins;
   if actual is distinct from candidates->'sessions' then raise exception 'Séances non identiques';end if;
   with ins as (insert into public.matches select * from jsonb_populate_recordset(null::public.matches,candidates->'matches') returning *) select coalesce(jsonb_agg(to_jsonb(ins) order by id),'[]') into actual from ins;
   if actual is distinct from candidates->'matches' then raise exception 'Matchs non identiques';end if;
   with ins as (insert into public.attendance select * from jsonb_populate_recordset(null::public.attendance,candidates->'attendance') returning *) select coalesce(jsonb_agg(to_jsonb(ins) order by id),'[]') into actual from ins;
   if actual is distinct from candidates->'attendance' then raise exception 'Pointages non identiques';end if;
   with ins as (insert into public.match_player_stats select * from jsonb_populate_recordset(null::public.match_player_stats,candidates->'match_player_stats') returning *) select coalesce(jsonb_agg(to_jsonb(ins) order by id),'[]') into actual from ins;
   if actual is distinct from candidates->'match_player_stats' then raise exception 'Statistiques non identiques';end if;
  end if;
 end if;
 return jsonb_build_object('summary',summary,'recoverable',total,'expected',fingerprint,'applied',p_apply is true and total>0,'safety_id',safety->>'id');
end $$;
revoke all on function public.coachpro_restore_sport_rows(uuid,uuid,uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.coachpro_restore_sport_rows(uuid,uuid,uuid,boolean,text) to authenticated;

-- Complement to the team sports and private clinical snapshots. Roster/account
-- links were intentionally excluded from client-visible archives. Keep the
-- original IDs and contact/role references in the existing operator-only vault.
-- Never copy auth.users, auth.identities, passwords, credentials or sessions.
create function coachpro_audit_private.capture_recovery_links()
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
   'profiles',coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from public.profiles x join ids on ids.id=x.id),'[]')
  )) into p;
  h:=encode(sha256(convert_to(p::text,'UTF8')),'hex');key:='recovery_links_'||c.id::text||'_'||h;
  if exists(select 1 from coachpro_audit_private.repair_snapshots where operation=key and sha256=h and encode(sha256(convert_to(payload::text,'UTF8')),'hex')=h) then reused:=reused+1;continue;end if;
  if used+octet_length(p::text)>8000000 then raise exception 'Protected recovery-link archive capacity reached; no archive deleted';end if;
  insert into coachpro_audit_private.repair_snapshots(operation,payload,sha256) values(key,p,h);used:=used+octet_length(p::text);saved:=saved+1;
 end loop;
 return jsonb_build_object('saved',saved,'reused',reused,'bytes',used);
end $$;
revoke all on function coachpro_audit_private.capture_recovery_links() from public,anon,authenticated;
