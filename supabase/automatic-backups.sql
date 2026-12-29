-- Automatic archives. No business records or existing archives are updated or deleted.
create schema coachpro_backup_private;
revoke all on schema coachpro_backup_private from public,anon,authenticated;
alter table public.coachpro_backups drop constraint coachpro_backups_kind_check,
 add constraint coachpro_backups_kind_check check(kind in ('manual','before_restore','automatic'));
create table coachpro_backup_private.schedules(
 owner_id uuid not null, club_id uuid not null references public.clubs(id), team_id uuid not null references public.teams(id),
 enabled boolean not null default true, updated_at timestamptz not null default now(),
 primary key(owner_id,club_id,team_id));
create table coachpro_backup_private.runs(
 owner_id uuid not null, club_id uuid not null, team_id uuid not null, run_date date not null,
 status text not null check(status in ('success','capacity','error')), archive_id uuid references public.coachpro_backups(id),
 at timestamptz not null default now(), primary key(owner_id,club_id,team_id,run_date));
create table coachpro_backup_private.clinical_archives(
 id uuid primary key default gen_random_uuid(), club_id uuid not null, team_id uuid not null, captured_at timestamptz not null default now(),
 payload jsonb not null, fingerprint text not null, size_bytes int not null check(size_bytes between 1 and 16000000),
 check(fingerprint=encode(sha256(convert_to(payload::text,'UTF8')),'hex')), check(size_bytes=octet_length(payload::text)),
 unique(club_id,team_id,fingerprint));
create table coachpro_backup_private.clinical_runs(
 club_id uuid not null, team_id uuid not null, run_date date not null, status text not null check(status in ('success','capacity','error')),
 archive_id uuid references coachpro_backup_private.clinical_archives(id), at timestamptz not null default now(),
 primary key(club_id,team_id,run_date));
alter table coachpro_backup_private.schedules enable row level security;
alter table coachpro_backup_private.runs enable row level security;
alter table coachpro_backup_private.clinical_archives enable row level security;
alter table coachpro_backup_private.clinical_runs enable row level security;
revoke all on all tables in schema coachpro_backup_private from public,anon,authenticated;
-- The only authenticated entry point can change its own exact scope, or see metadata.
create function coachpro_backup_private.settings(p_club uuid,p_team uuid,p_action text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s boolean; r record; a record; m record; n bigint; b bigint;
begin
 if u is null or p_club is null or p_team is null or not public.can_manage_club_records(p_club,p_team) or not public.coachpro_tactical_scope(p_club,p_team) then
  raise exception 'Accès sauvegarde refusé' using errcode='42501';
 end if;
 if p_action not in ('status','enable','pause') or p_action is null then raise exception 'Action invalide'; end if;
 if p_action<>'status' then
  insert into coachpro_backup_private.schedules values(u,p_club,p_team,p_action='enable',now())
  on conflict(owner_id,club_id,team_id) do update set enabled=excluded.enabled,updated_at=excluded.updated_at;
 end if;
 select enabled into s from coachpro_backup_private.schedules where owner_id=u and club_id=p_club and team_id=p_team;
 select * into r from coachpro_backup_private.runs where owner_id=u and club_id=p_club and team_id=p_team order by run_date desc limit 1;
 select created_at, fingerprint=encode(sha256(convert_to(payload::text,'UTF8')),'hex') as valid into a from public.coachpro_backups where owner_id=u and club_id=p_club and team_id=p_team and kind='automatic' order by created_at desc limit 1;
 select cr.status,cr.at,ca.fingerprint=encode(sha256(convert_to(ca.payload::text,'UTF8')),'hex') as valid into m from coachpro_backup_private.clinical_runs cr left join coachpro_backup_private.clinical_archives ca on ca.id=cr.archive_id where cr.club_id=p_club and cr.team_id=p_team order by cr.run_date desc limit 1;
 select count(*),coalesce(sum(size_bytes),0) into n,b from public.coachpro_backups where owner_id=u and club_id=p_club and team_id=p_team and kind='automatic';
 return jsonb_build_object('enabled',coalesce(s,false),'last_status',r.status,'last_run',r.at,'last_archive',a.created_at,'integrity',a.valid,'count',n,'bytes',b,'max_count',60,'max_bytes',40000000,'clinical_status',m.status,'clinical_run',m.at,'clinical_integrity',m.valid);
end $$;
revoke all on function coachpro_backup_private.settings(uuid,uuid,text) from public,anon,authenticated;
grant usage on schema coachpro_backup_private to authenticated;
grant execute on function coachpro_backup_private.settings(uuid,uuid,text) to authenticated;
create function public.coachpro_backup_automation(p_club uuid,p_team uuid,p_action text default 'status')
returns jsonb language sql security invoker set search_path='' as $$
 select coachpro_backup_private.settings(p_club,p_team,p_action)
$$;
revoke all on function public.coachpro_backup_automation(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.coachpro_backup_automation(uuid,uuid,text) to authenticated;

-- Trusted scheduler only; never callable by a mobile user. Clinical snapshot is
-- independently scoped to the roster and exact team, with no client-visible payload.
create function coachpro_backup_private.capture_clinical(c uuid,t uuid,d date)
returns void language plpgsql security invoker set search_path='' as $$
declare p jsonb; h text; n int; a uuid;
begin
 if exists(select 1 from coachpro_backup_private.clinical_runs where club_id=c and team_id=t and run_date=d) then return; end if;
 with roster as (
 select distinct pl.id from public.players pl where pl.club_id=c and (
 exists(select 1 from public.team_members tm where tm.team_id=t and tm.member_role='player' and tm.player_id=pl.id)
 or exists(select 1 from public.attendance att join public.sessions ss on ss.id=att.session_id where att.player_id=pl.id and ss.club_id=c and ss.team_id=t)
 or exists(select 1 from public.match_player_stats ms join public.matches mm on mm.id=ms.match_id where ms.player_id=pl.id and mm.club_id=c and mm.team_id=t)
 or exists(select 1 from coachpro_medical_private.cases cc where cc.club_id=c and cc.team_id=t and cc.player_id=pl.id)
 )), scoped_cases as (select * from coachpro_medical_private.cases cc where cc.club_id=c and cc.team_id=t)
 select jsonb_build_object('version',1,'club_id',c,'team_id',t,'sources',jsonb_build_object(
 'legacy',coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from public.medical_records x join roster rr on rr.id=x.player_id where x.club_id=c),'[]'),
 'cases',coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from scoped_cases x),'[]'),
 'events',coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from coachpro_medical_private.events x join scoped_cases cc on cc.id=x.case_id),'[]'),
 'documents',coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from coachpro_medical_private.documents x join scoped_cases cc on cc.id=x.case_id),'[]'),
 'reports',coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from coachpro_medical_private.reports x where x.club_id=c and x.team_id=t),'[]'),
 'staff',coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from coachpro_medical_private.staff x where x.club_id=c and x.team_id=t),'[]'),
 'audit',coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from coachpro_medical_private.audit x where x.club_id=c and x.team_id=t),'[]'),
 'legacy_returns',coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from coachpro_medical_private.legacy_returns x where x.club_id=c and x.team_id=t),'[]')
 )) into p;
 h:=encode(sha256(convert_to(p::text,'UTF8')),'hex'); n:=octet_length(p::text);
 select id into a from coachpro_backup_private.clinical_archives where club_id=c and team_id=t and fingerprint=h;
 if a is null then
  if n>16000000 or n+(select coalesce(sum(size_bytes),0) from coachpro_backup_private.clinical_archives)>60000000 then
   insert into coachpro_backup_private.clinical_runs values(c,t,d,'capacity',null,now()); return;
  end if;
  insert into coachpro_backup_private.clinical_archives(club_id,team_id,payload,fingerprint,size_bytes) values(c,t,p,h,n) returning id into a;
 end if;
 insert into coachpro_backup_private.clinical_runs values(c,t,d,'success',a,now());
end $$;
revoke all on function coachpro_backup_private.capture_clinical(uuid,uuid,date) from public,anon,authenticated;

create function coachpro_backup_private.run_daily()
returns void language plpgsql security invoker set search_path='' as $$
declare s record; d date:=(now() at time zone 'Africa/Algiers')::date; r jsonb; a uuid; previous_id uuid; n bigint; b bigint; good boolean;
begin
 if current_user<>'postgres' then raise exception 'Scheduler only' using errcode='42501'; end if;
 if not pg_try_advisory_xact_lock(617391483236::bigint) then return; end if;
 for s in select * from coachpro_backup_private.schedules where enabled order by club_id,team_id,owner_id loop
  -- Existing RLS and existing scope checks are reused under the owner's identity.
  -- A deactivated or revoked account cannot create another archive.
  good:=false;
  begin
   perform set_config('request.jwt.claim.sub',s.owner_id::text,true);
   perform set_config('request.jwt.claims',jsonb_build_object('sub',s.owner_id,'role','authenticated')::text,true);
   execute 'set local role authenticated';
   good:=public.can_manage_club_records(s.club_id,s.team_id) and public.coachpro_tactical_scope(s.club_id,s.team_id);
   execute 'reset role';
  exception when others then
   good:=false;
  end;
  if not good then
   insert into coachpro_backup_private.runs values(s.owner_id,s.club_id,s.team_id,d,'error',null,now()) on conflict do nothing;
   continue;
  end if;
  if not exists(select 1 from coachpro_backup_private.runs where owner_id=s.owner_id and club_id=s.club_id and team_id=s.team_id and run_date=d) then
   begin
    select count(*),coalesce(sum(size_bytes),0) into n,b from public.coachpro_backups where owner_id=s.owner_id and club_id=s.club_id and team_id=s.team_id and kind='automatic';
    if n>=60 or b>=40000000 or (select coalesce(sum(size_bytes),0) from public.coachpro_backups where kind='automatic')>=100000000 then
     insert into coachpro_backup_private.runs values(s.owner_id,s.club_id,s.team_id,d,'capacity',null,now());
    else
     execute 'set local role authenticated';
     r:=public.coachpro_create_backup(s.club_id,s.team_id,'Sauvegarde automatique · '||d::text,'manual');
     execute 'reset role';
     a:=(r->>'id')::uuid;
     -- Identical sources reuse an existing verified automatic archive. Roll back
     -- only this uncommitted insert; never delete or change a committed archive.
     select old.id into previous_id from public.coachpro_backups old join public.coachpro_backups fresh on fresh.id=a
       where old.owner_id=s.owner_id and old.club_id=s.club_id and old.team_id=s.team_id and old.kind='automatic'
       and old.payload->'sources'=fresh.payload->'sources'
       and old.fingerprint=encode(sha256(convert_to(old.payload::text,'UTF8')),'hex')
       order by old.created_at desc limit 1;
     if previous_id is not null then raise exception using errcode='P0004',message='unchanged'; end if;
     -- Raise and roll back the transient insert if the budget would be exceeded.
     if b+(r->>'size_bytes')::int>40000000 or (select coalesce(sum(size_bytes),0) from public.coachpro_backups where kind='automatic')+(r->>'size_bytes')::int>100000000 then raise exception using errcode='P0003',message='capacity'; end if;
     update public.coachpro_backups set kind='automatic' where id=a and owner_id=s.owner_id and club_id=s.club_id and team_id=s.team_id and kind='manual' and fingerprint=encode(sha256(convert_to(payload::text,'UTF8')),'hex');
     if not found then raise exception 'Archive non vérifiée'; end if;
     insert into coachpro_backup_private.runs values(s.owner_id,s.club_id,s.team_id,d,'success',a,now());
    end if;
   exception when sqlstate 'P0004' then
    insert into coachpro_backup_private.runs values(s.owner_id,s.club_id,s.team_id,d,'success',previous_id,now());
   when sqlstate 'P0003' then
    insert into coachpro_backup_private.runs values(s.owner_id,s.club_id,s.team_id,d,'capacity',null,now());
   when others then
    insert into coachpro_backup_private.runs values(s.owner_id,s.club_id,s.team_id,d,'error',null,now());
   end;
  end if;
  begin
   perform coachpro_backup_private.capture_clinical(s.club_id,s.team_id,d);
  exception when others then
   insert into coachpro_backup_private.clinical_runs values(s.club_id,s.team_id,d,'error',null,now()) on conflict do nothing;
  end;
 end loop;
 perform set_config('request.jwt.claim.sub','',true);
 perform set_config('request.jwt.claims','{}',true);
end $$;
revoke all on function coachpro_backup_private.run_daily() from public,anon,authenticated;
