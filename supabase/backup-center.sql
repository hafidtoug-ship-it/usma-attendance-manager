-- Coach TOUG Pro: additive, owner/team scoped archives and non-destructive recovery.
-- No old policies, tables or business records are altered by this migration.
create table public.coachpro_backups (
 id uuid primary key default gen_random_uuid(),
 club_id uuid not null references public.clubs(id),
 team_id uuid not null references public.teams(id),
 owner_id uuid not null,
 created_at timestamptz not null default now(),
 label text not null check (length(label) between 1 and 120),
 kind text not null check (kind in ('manual','before_restore')),
 payload jsonb not null,
 counts jsonb not null,
 size_bytes integer not null check (size_bytes between 1 and 12000000),
 fingerprint text not null check (length(fingerprint)=64),
 check (jsonb_typeof(payload)='object' and payload->>'version'='1' and payload->>'club_id'=club_id::text and payload->>'team_id'=team_id::text and payload->>'owner_id'=owner_id::text),
 check (size_bytes=octet_length(payload::text)),
 check (fingerprint=encode(sha256(convert_to(payload::text,'UTF8')),'hex'))
);
alter table public.coachpro_backups enable row level security;
revoke all on public.coachpro_backups from public, anon, authenticated;
grant select,insert on public.coachpro_backups to authenticated;
create index coachpro_backups_scope_time on public.coachpro_backups(owner_id,club_id,team_id,created_at desc);
create policy coachpro_backup_read on public.coachpro_backups for select to authenticated using (
 owner_id=(select auth.uid()) and public.can_manage_club_records(club_id,team_id)
 and public.coachpro_tactical_scope(club_id,team_id));
create policy coachpro_backup_insert on public.coachpro_backups for insert to authenticated with check (
 owner_id=(select auth.uid()) and public.can_manage_club_records(club_id,team_id)
 and public.coachpro_tactical_scope(club_id,team_id));

-- Every read uses existing RLS, plus explicit club/team filters. No auth credentials,
-- signed Storage bytes or other coaches' private workspaces are included.
create function public.coachpro_create_backup(p_club uuid,p_team uuid,p_label text,p_kind text default 'manual')
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_uid uuid:=auth.uid(); v_data jsonb; v_summary jsonb; v_payload jsonb; v_id uuid; v_time timestamptz:=clock_timestamp(); v_bytes integer; v_hash text;
begin
 if v_uid is null or p_club is null or p_team is null or not public.can_manage_club_records(p_club,p_team) or not public.coachpro_tactical_scope(p_club,p_team) then raise exception 'Accès sauvegarde refusé' using errcode='42501'; end if;
 if p_kind not in ('manual','before_restore') or p_label is null or length(trim(p_label)) not between 1 and 120 then raise exception 'Nom de sauvegarde invalide'; end if;
 -- Snapshot assembled by a single SQL statement: relational rows belong to the same read snapshot.
 with roster as (
  select distinct p.id from public.players p where p.club_id=p_club and (
   exists(select 1 from public.team_members tm where tm.team_id=p_team and tm.member_role='player' and tm.player_id=p.id)
   or exists(select 1 from public.attendance a join public.sessions s on s.id=a.session_id where a.player_id=p.id and s.club_id=p_club and s.team_id=p_team)
   or exists(select 1 from public.match_player_stats a join public.matches m on m.id=a.match_id where a.player_id=p.id and m.club_id=p_club and m.team_id=p_team)
  )
 ), sources as (
  select 'team' as k,coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]'::jsonb) as rows from public.teams t where t.id=p_team and t.club_id=p_club
  union all select 'players',coalesce(jsonb_agg(to_jsonb(t)-'email'-'auth_user_id' order by t.id),'[]') from public.players t join roster r on r.id=t.id where t.club_id=p_club
  union all select 'sessions',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.sessions t where t.club_id=p_club and t.team_id=p_team
  union all select 'attendance',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.attendance t join public.sessions s on s.id=t.session_id where t.club_id=p_club and s.club_id=p_club and s.team_id=p_team
  union all select 'matches',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.matches t where t.club_id=p_club and t.team_id=p_team
  union all select 'match_player_stats',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.match_player_stats t join public.matches m on m.id=t.match_id where t.club_id=p_club and m.club_id=p_club and m.team_id=p_team
  union all select 'medical_records',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.medical_records t join roster r on r.id=t.player_id where t.club_id=p_club
  union all select 'coach_training_details',coalesce(jsonb_agg(to_jsonb(t) order by t.session_id),'[]') from public.coach_training_details t join public.sessions s on s.id=t.session_id where t.club_id=p_club and s.club_id=p_club and s.team_id=p_team
  union all select 'training_plans',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.training_plans t where t.club_id=p_club and t.team_id=p_team
  union all select 'match_rotations',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.match_rotations t where t.club_id=p_club and t.team_id=p_team
  union all select 'player_development_goals',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.player_development_goals t where t.club_id=p_club and t.team_id=p_team
  union all select 'player_development_goal_updates',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.player_development_goal_updates t where t.club_id=p_club and t.team_id=p_team
  union all select 'player_goal_responses',coalesce(jsonb_agg(to_jsonb(t) order by t.goal_id,t.player_id),'[]') from public.player_goal_responses t where t.club_id=p_club and t.team_id=p_team
  union all select 'coach_player_period_evaluations',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.coach_player_period_evaluations t where t.club_id=p_club and t.team_id=p_team
  union all select 'player_position_evaluations',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.player_position_evaluations t join roster r on r.id=t.player_id where t.club_id=p_club
  union all select 'player_monthly_primes',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.player_monthly_primes t where t.club_id=p_club and t.team_id=p_team
  union all select 'absence_justifications',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.absence_justifications t where t.club_id=p_club and t.team_id=p_team
  union all select 'coachpro_staff_revisions',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.coachpro_staff_revisions t where t.club_id=p_club and t.team_id=p_team
  union all select 'coachpro_comm_posts',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from (select id,club_id,team_id,audience,kind,title,body,priority,event_date,event_time,event_place,created_by,created_at from public.coachpro_comm_posts where club_id=p_club and team_id=p_team) t
  union all select 'coachpro_comm_events',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.coachpro_comm_events t where t.club_id=p_club and t.team_id=p_team
  union all select 'coachpro_comm_targets',coalesce(jsonb_agg(to_jsonb(t) order by t.post_id,t.player_id),'[]') from public.coachpro_comm_targets t where t.club_id=p_club and t.team_id=p_team
  union all select 'coachpro_comm_archives',coalesce(jsonb_agg(to_jsonb(t) order by t.post_id),'[]') from public.coachpro_comm_archives t where t.club_id=p_club and t.team_id=p_team
  union all select 'coachpro_tactical_shares',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.coachpro_tactical_shares t where t.club_id=p_club and t.team_id=p_team
  union all select 'player_media_assets',coalesce(jsonb_agg(to_jsonb(t) order by t.player_id),'[]') from public.player_media_assets t where t.club_id=p_club and t.team_id=p_team
  union all select 'team_media_assets',coalesce(jsonb_agg(to_jsonb(t) order by t.team_id),'[]') from public.team_media_assets t where t.club_id=p_club and t.team_id=p_team
  union all select 'workspace',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from public.coachpro_workspace t where t.club_id=p_club and t.team_id=p_team and (t.owner_id=v_uid or t.workspace_key='calendrier')
 )
 select jsonb_object_agg(k,rows),jsonb_object_agg(k,jsonb_array_length(rows)) into v_data,v_summary from sources;
 v_payload:=jsonb_build_object('version',1,'club_id',p_club,'team_id',p_team,'owner_id',v_uid,'captured_at',v_time,'sources',v_data);
 v_bytes:=octet_length(v_payload::text);
 if v_bytes>12000000 then raise exception 'Archive trop volumineuse; contacter le support'; end if;
 v_hash:=encode(sha256(convert_to(v_payload::text,'UTF8')),'hex');
 insert into public.coachpro_backups(club_id,team_id,owner_id,created_at,label,kind,payload,counts,size_bytes,fingerprint)
 values(p_club,p_team,v_uid,v_time,trim(p_label),p_kind,v_payload,v_summary,v_bytes,v_hash) returning id into v_id;
 return jsonb_build_object('id',v_id,'created_at',v_time,'label',trim(p_label),'kind',p_kind,'counts',v_summary,'size_bytes',v_bytes,'fingerprint',v_hash);
end $$;
revoke all on function public.coachpro_create_backup(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.coachpro_create_backup(uuid,uuid,text,text) to authenticated;

-- Preview and apply share one algorithm. Only new IDs in four safe library arrays.
-- Same-ID current entries always win. Entire relational tables are never written.
create function public.coachpro_restore_missing(p_club uuid,p_team uuid,p_backup uuid,p_modules text[],p_apply boolean default false,p_expected jsonb default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_uid uuid:=auth.uid(); v_archive jsonb; v_old jsonb; v_ws uuid; v_live jsonb; v_next jsonb; v_key text; v_src jsonb; v_current jsonb; v_add jsonb; v_seen jsonb:='{}'; v_result jsonb:='{}'; v_totals jsonb:='{}'; v_changes integer:=0; v_safe jsonb; v_saved jsonb;
begin
 if v_uid is null or p_club is null or p_team is null or not public.can_manage_club_records(p_club,p_team) or not public.coachpro_tactical_scope(p_club,p_team) then raise exception 'Accès restauration refusé' using errcode='42501'; end if;
 if p_modules is null or cardinality(p_modules) not between 1 and 4 or exists(select 1 from unnest(p_modules) as m where m is null or m not in ('plays','exos','seances','notes')) then raise exception 'Modules non autorisés'; end if;
 select payload into v_archive from public.coachpro_backups where id=p_backup and club_id=p_club and team_id=p_team and owner_id=v_uid and fingerprint=encode(sha256(convert_to(payload::text,'UTF8')),'hex');
 if v_archive is null then raise exception 'Archive absente ou inaccessible'; end if;
 select x->'workspace_data' into v_old from jsonb_array_elements(v_archive->'sources'->'workspace') x where x->>'workspace_key'='principal' and x->>'owner_id'=v_uid::text and x->>'club_id'=p_club::text and x->>'team_id'=p_team::text limit 1;
 if v_old is null then raise exception 'Cette archive ne contient pas ton espace principal'; end if;
 select id,workspace_data into v_ws,v_live from public.coachpro_workspace where club_id=p_club and team_id=p_team and owner_id=v_uid and workspace_key='principal' for update;
 if v_ws is null or jsonb_typeof(v_live)<>'object' then raise exception 'Espace principal non disponible. Recharge les données du club.'; end if;
 v_next:=v_live;
 for v_key in select distinct unnest(p_modules) loop
  v_src:=coalesce(v_old->v_key,'[]'::jsonb);v_current:=coalesce(v_live->v_key,'[]'::jsonb);
  if jsonb_typeof(v_src)<>'array' or jsonb_typeof(v_current)<>'array' then raise exception 'Structure invalide : %',v_key; end if;
  if p_apply and (p_expected is null or p_expected->v_key is distinct from v_current) then raise exception 'Les données ont changé depuis la simulation. Recommence.' using errcode='40001'; end if;
  -- Reject malformed archive records rather than reconstructing missing IDs or changing old records.
  if exists(select 1 from jsonb_array_elements(v_src) e where jsonb_typeof(e)<>'object' or jsonb_typeof(e->'id') is distinct from 'string' or length(e->>'id') not between 1 and 160) then raise exception 'Une entrée de % ne possède pas d’identifiant valide',v_key; end if;
  select coalesce(jsonb_agg(candidate.e order by candidate.ord),'[]'::jsonb) into v_add from (
    select distinct on (e->>'id') e,ord from jsonb_array_elements(v_src) with ordinality as a(e,ord)
    where not exists(select 1 from jsonb_array_elements(v_current) x where x->>'id'=e->>'id') order by e->>'id',ord
  ) candidate;
  v_seen:=v_seen||jsonb_build_object(v_key,v_current);
  v_result:=v_result||jsonb_build_object(v_key,v_current||v_add);
  v_totals:=v_totals||jsonb_build_object(v_key,jsonb_build_object('current',jsonb_array_length(v_current),'archived',jsonb_array_length(v_src),'added',jsonb_array_length(v_add),'skipped',jsonb_array_length(v_src)-jsonb_array_length(v_add)));
  v_changes:=v_changes+jsonb_array_length(v_add);
  if jsonb_array_length(v_add)>0 then v_next:=jsonb_set(v_next,array[v_key],v_current||v_add,true); end if;
 end loop;
 if p_apply and v_changes>0 then
  v_safe:=public.coachpro_create_backup(p_club,p_team,'Sécurité avant restauration','before_restore');
  update public.coachpro_workspace set workspace_data=v_next,updated_at=clock_timestamp() where id=v_ws and owner_id=v_uid returning workspace_data into v_saved;
  if v_saved is null then raise exception 'Restauration non enregistrée'; end if;
 end if;
 return jsonb_build_object('applied',p_apply and v_changes>0,'added',v_changes,'summary',v_totals,'current',v_seen,'merged',v_result,'safety_id',v_safe->>'id');
end $$;
revoke all on function public.coachpro_restore_missing(uuid,uuid,uuid,text[],boolean,jsonb) from public,anon,authenticated;
grant execute on function public.coachpro_restore_missing(uuid,uuid,uuid,text[],boolean,jsonb) to authenticated;
