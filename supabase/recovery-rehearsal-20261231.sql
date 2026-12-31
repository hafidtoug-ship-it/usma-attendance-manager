-- Operator-only rehearsal. All writes below target pg_temp. No public or
-- clinical live rows are added, changed or removed. The temporary tables
-- disappear when the transaction ends. Returns aggregate evidence only.
create temp table recovery_rehearsal_results(club text,source text,archived int,reconstituted int) on commit drop;
do $$
declare c record; a jsonb; supplemental jsonb; clinical jsonb; k text; source_table text; sch text; src jsonb; archived int; rebuilt int; pk text; expected jsonb; actual jsonb;
begin
 for c in select id,name from public.clubs order by name loop
   select b.payload->'sources' into a from public.coachpro_backups b where b.club_id=c.id and b.fingerprint=encode(sha256(convert_to(b.payload::text,'UTF8')),'hex') order by b.created_at desc limit 1;
   select b.payload->'sources' into supplemental from coachpro_audit_private.repair_snapshots b where b.operation like 'recovery_links_%' and b.payload->>'club_id'=c.id::text and b.sha256=encode(sha256(convert_to(b.payload::text,'UTF8')),'hex') order by b.created_at desc limit 1;
   select b.payload->'sources' into clinical from coachpro_backup_private.clinical_archives b where b.club_id=c.id and b.fingerprint=encode(sha256(convert_to(b.payload::text,'UTF8')),'hex') order by b.captured_at desc limit 1;
   if a is null or supplemental is null or clinical is null then raise exception 'Incomplete archive set for %',c.name;end if;
   for k,sch,source_table,src in
     select x.k,'public',x.tab,supplemental->x.k from (values('club','clubs'),('teams','teams'),('players_full','players'),('club_members','club_members'),('team_members','team_members'),('profiles','profiles'),('comm_posts_full','coachpro_comm_posts'),('workspace_full','coachpro_workspace')) x(k,tab)
     union all select x.k,'public',x.k,a->x.k from (values('sessions'),('attendance'),('matches'),('match_player_stats'),('coach_training_details'),('training_plans'),('match_rotations'),('player_development_goals'),('player_development_goal_updates'),('player_goal_responses'),('coach_player_period_evaluations'),('player_position_evaluations'),('player_monthly_primes'),('absence_justifications'),('coachpro_staff_revisions'),('coachpro_comm_events'),('coachpro_comm_targets'),('coachpro_comm_archives'),('coachpro_tactical_shares'),('player_media_assets'),('team_media_assets')) x(k)
     union all select 'legacy','public','medical_records',clinical->'legacy'
     union all select x.k,'coachpro_medical_private',x.k,clinical->x.k from (values('cases'),('events'),('documents'),('reports'),('staff'),('audit'),('legacy_returns')) x(k)
   loop
      if jsonb_typeof(src) is distinct from 'array' then raise exception 'Archive source missing: % %',c.name,k;end if;
      archived:=jsonb_array_length(src);
      -- NOT NULL/check/unique constraints are retained. Foreign keys/triggers
      -- are not copied by LIKE: validate those separately before real recovery.
      execute format('create temp table rehearsal_row (like %I.%I including constraints including indexes) on commit drop',sch,source_table);
      -- Explicit projected fields omitted in older sports archive posts may
      -- be nullable/defaulted; the rehearsal must expose any mismatch.
      execute format('insert into pg_temp.rehearsal_row select * from jsonb_populate_recordset(null::%I.%I,$1)',sch,source_table) using src;
      execute 'select count(*) from pg_temp.rehearsal_row' into rebuilt;
      if rebuilt<>archived then raise exception 'Rebuild count mismatch % %',c.name,k;end if;
      -- Verify every archived field, including nulls, IDs, license and bytes.
      execute 'select coalesce(jsonb_agg(to_jsonb(t) order by to_jsonb(t)::text),''[]''::jsonb) from pg_temp.rehearsal_row t' into actual;
      if exists(select 1 from jsonb_array_elements(src) s where not exists(select 1 from jsonb_array_elements(actual) r where r @> s)) then raise exception 'Rebuild field mismatch % %',c.name,k;end if;
      insert into pg_temp.recovery_rehearsal_results values(c.name,k,archived,rebuilt);
      execute 'drop table pg_temp.rehearsal_row';
   end loop;
 end loop;
end $$;
select club,count(*) sources,sum(archived) archived_rows,sum(reconstituted) recreated_rows,bool_and(archived=reconstituted) identical_counts from pg_temp.recovery_rehearsal_results group by club order by club;
