-- Private clinical space. No existing medical record is imported, edited or deleted by this migration.
create schema coachpro_medical_private;
revoke all on schema coachpro_medical_private from public,anon,authenticated;
grant usage on schema coachpro_medical_private to authenticated;
create table coachpro_medical_private.staff (
 id uuid primary key default gen_random_uuid(), club_id uuid not null references public.clubs(id),
 team_id uuid not null references public.teams(id), user_id uuid not null references public.profiles(id),
 assigned_by uuid not null, assigned_at timestamptz not null default now(), revoked_at timestamptz, revoked_by uuid,
 unique(club_id,team_id,user_id)
);
create unique index medical_staff_one_active_team on coachpro_medical_private.staff(user_id) where revoked_at is null;
create table coachpro_medical_private.cases (
 id uuid primary key default gen_random_uuid(), club_id uuid not null references public.clubs(id), team_id uuid not null references public.teams(id),
 player_id uuid not null references public.players(id), legacy_id uuid not null unique references public.medical_records(id),
 title text not null check(length(title) between 1 and 200), onset date not null,
 body_region text not null default '', side text not null default '' check(side in ('','left','right','bilateral','na')),
 circumstances text not null default '', assessment text not null default '', clinical_plan text not null default '',
 status text not null default 'unavailable' check(status in ('unavailable','adapted','training','available')),
 sport_restrictions text not null default '' check(length(sport_restrictions)<=500),
 expected_return date, next_visit date, certificate_status text not null default 'non_fourni' check(certificate_status in ('non_fourni','recu','a_renouveler','non_requis')),
 certificate_date date, certificate_expiry date, clearance_reference text not null default '',
 created_by uuid not null, created_at timestamptz not null default now(), updated_by uuid not null, updated_at timestamptz not null default now(), closed_at timestamptz,
 check(expected_return is null or expected_return>=onset),check(certificate_expiry is null or certificate_date is null or certificate_expiry>=certificate_date),
 check((status='available')=(closed_at is not null))
);
create index medical_case_team on coachpro_medical_private.cases(club_id,team_id,player_id,updated_at desc);
create table coachpro_medical_private.events (
 id uuid primary key default gen_random_uuid(), case_id uuid not null references coachpro_medical_private.cases(id),
 event_date date not null, kind text not null check(kind in ('assessment','treatment','rehab','test','referral','followup','status','correction')),
 pain integer check(pain between 0 and 10), observations text not null default '', intervention text not null default '',
 response text not null default '', next_plan text not null default '', author_id uuid not null,
 created_at timestamptz not null default now()
);
create index medical_event_case on coachpro_medical_private.events(case_id,event_date desc,created_at desc);
create table coachpro_medical_private.documents(
 id uuid primary key default gen_random_uuid(),case_id uuid not null references coachpro_medical_private.cases(id),
 kind text not null check(kind in ('certificate','exam','report','other')), file_name text not null check(length(file_name) between 1 and 160),
 mime text not null check(mime in ('application/pdf','image/jpeg','image/png')), file_data bytea not null check(octet_length(file_data) between 1 and 2097152),
 uploaded_by uuid not null, created_at timestamptz not null default now()
);
create index medical_document_case on coachpro_medical_private.documents(case_id,created_at desc);
create table coachpro_medical_private.reports(
 id uuid primary key default gen_random_uuid(),club_id uuid not null references public.clubs(id),team_id uuid not null references public.teams(id),
 player_id uuid not null references public.players(id), reporter_id uuid not null, report_date date not null default current_date,
 reason text not null check(length(reason) between 1 and 1000), reviewed_at timestamptz, reviewed_by uuid, created_at timestamptz not null default now()
);
create index medical_report_team on coachpro_medical_private.reports(club_id,team_id,created_at desc);
create table coachpro_medical_private.audit(
 id bigint generated always as identity primary key, club_id uuid not null,team_id uuid not null, actor_id uuid not null,
 action text not null, target_id uuid, at timestamptz not null default now()
);
alter table coachpro_medical_private.staff enable row level security;
alter table coachpro_medical_private.cases enable row level security;
alter table coachpro_medical_private.events enable row level security;
alter table coachpro_medical_private.documents enable row level security;
alter table coachpro_medical_private.reports enable row level security;
alter table coachpro_medical_private.audit enable row level security;
revoke all on all tables in schema coachpro_medical_private from public,anon,authenticated;
revoke all on all sequences in schema coachpro_medical_private from public,anon,authenticated;

create function coachpro_medical_private.eligible(p_uid uuid) returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.profiles p join auth.users u on u.id=p.id where p.id=p_uid and p.role='pending' and u.email_confirmed_at is not null)
 and not exists(select 1 from public.club_members where user_id=p_uid)
 and not exists(select 1 from public.team_members where user_id=p_uid)
 and not exists(select 1 from public.players where auth_user_id=p_uid)
 and not exists(select 1 from public.platform_admins where user_id=p_uid)
$$;
create function coachpro_medical_private.kin(p_uid uuid,p_club uuid,p_team uuid) returns boolean language sql stable security invoker set search_path='' as $$
 select coachpro_medical_private.eligible(p_uid) and exists(select 1 from coachpro_medical_private.staff s join public.teams t on t.id=s.team_id join public.clubs c on c.id=s.club_id where s.user_id=p_uid and s.club_id=p_club and s.team_id=p_team and s.revoked_at is null and t.club_id=c.id and t.is_active and c.is_active)
$$;
create function coachpro_medical_private.roster(p_club uuid,p_team uuid,p_player uuid) returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.players p join public.team_members tm on tm.player_id=p.id join public.teams t on t.id=tm.team_id where p.id=p_player and p.club_id=p_club and t.club_id=p_club and t.id=p_team and tm.member_role='player')
$$;
create function coachpro_medical_private.sport_status(p_club uuid,p_team uuid,p_actor uuid,p_player uuid default null)
returns jsonb language sql stable security invoker set search_path='' as $$
 with roster as (
 select distinct p.id,p.full_name,p.player_number,p.is_active from public.players p join public.team_members tm on tm.player_id=p.id where p.club_id=p_club and tm.team_id=p_team and tm.member_role='player' and (p_player is null or p.id=p_player)
 ), open_cases as (
 select c.player_id,c.status,c.expected_return,c.sport_restrictions from coachpro_medical_private.cases c join roster r on r.id=c.player_id where c.club_id=p_club and c.team_id=p_team and c.closed_at is null
 union all
 select m.player_id,'unavailable',m.expected_return,'' from public.medical_records m join roster r on r.id=m.player_id where m.club_id=p_club and m.actual_return is null and not exists(select 1 from coachpro_medical_private.cases c where c.legacy_id=m.id)
 ), summaries as (
 select r.id,r.full_name,r.player_number,r.is_active,
 case when exists(select 1 from open_cases o where o.player_id=r.id and status='unavailable') then 'unavailable'
 when exists(select 1 from open_cases o where o.player_id=r.id and status='adapted') then 'adapted'
 when exists(select 1 from open_cases o where o.player_id=r.id and status='training') then 'training'
 else 'no_open_case' end status,
 (select max(o.expected_return) from open_cases o where o.player_id=r.id) expected_return,
 coalesce((select jsonb_agg(distinct o.sport_restrictions) from open_cases o where o.player_id=r.id and o.sport_restrictions<>''),'[]') restrictions,
 (select count(*) from open_cases o where o.player_id=r.id) open_count
 from roster r
 ) select coalesce(jsonb_agg(to_jsonb(s) order by s.player_number,s.full_name),'[]') from summaries s
$$;

-- The single private elevated entry point performs all scope checks before clinical reads/writes.
create function coachpro_medical_private.run(p_action text,p_args jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); cl uuid; tm uuid; pid uuid; rid uuid; iid uuid; target uuid;
 action text:=p_action; a jsonb:=coalesce(p_args,'{}'); k boolean; coach boolean; self_id uuid;
 c coachpro_medical_private.cases%rowtype; legacy public.medical_records%rowtype; st text;
 new_status text; cert text; d date; exp date; nv date; cd date; ce date; txt text; v jsonb; doc coachpro_medical_private.documents%rowtype; raw bytea; mime text;
begin
 if u is null then raise exception 'Connexion obligatoire' using errcode='42501'; end if;
 if action='context' then
   select jsonb_build_object('club',s.club_id,'team',s.team_id,'club_name',clb.name,'team_name',t.name,'season',t.season)
   into v from coachpro_medical_private.staff s join public.teams t on t.id=s.team_id join public.clubs clb on clb.id=s.club_id
   where s.user_id=u and s.revoked_at is null and coachpro_medical_private.kin(u,s.club_id,s.team_id);
   return coalesce(v,'null'::jsonb);
 end if;
 cl:=(a->>'club')::uuid;tm:=(a->>'team')::uuid;
 if cl is null or tm is null or not exists(select 1 from public.teams t join public.clubs b on b.id=t.club_id where t.id=tm and b.id=cl and t.is_active and b.is_active) then raise exception 'Équipe non autorisée' using errcode='42501'; end if;
 k:=coachpro_medical_private.kin(u,cl,tm);
 coach:=public.can_manage_club_records(cl,tm);
 select p.id into self_id from public.players p where p.auth_user_id=u and coachpro_medical_private.roster(cl,tm,p.id) limit 1;
 if action='status' then
  if not (k or coach or self_id is not null) then raise exception 'Accès refusé' using errcode='42501'; end if;
  return coachpro_medical_private.sport_status(cl,tm,u,case when k or coach then null else self_id end);
 end if;
 if not (k or coach) then raise exception 'Accès médical refusé' using errcode='42501'; end if;
 if action='overview' then
   v:=jsonb_build_object('mode',case when k then 'kin' else 'coach' end,'players',coachpro_medical_private.sport_status(cl,tm,u),
    'staff',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',coalesce(p.full_name,''),'email',case when coach then p.email else null end,'assigned_at',s.assigned_at,'eligible',coachpro_medical_private.kin(s.user_id,cl,tm)) order by s.assigned_at) from coachpro_medical_private.staff s join public.profiles p on p.id=s.user_id where s.club_id=cl and s.team_id=tm and s.revoked_at is null) ,'[]'),
    'reports',coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc) from coachpro_medical_private.reports r where r.club_id=cl and r.team_id=tm and coachpro_medical_private.roster(cl,tm,r.player_id) and (k or r.reporter_id=u)),'[]'));
   if k then
    v:=v||jsonb_build_object('cases',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'player_id',x.player_id,'title',x.title,'onset',x.onset,'status',x.status,'closed_at',x.closed_at,'next_visit',x.next_visit,'certificate_expiry',x.certificate_expiry) order by x.updated_at desc) from coachpro_medical_private.cases x where x.club_id=cl and x.team_id=tm and coachpro_medical_private.roster(cl,tm,x.player_id)),'[]'),
     'legacy',coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'player_id',m.player_id,'injury',m.injury,'injury_date',m.injury_date,'actual_return',m.actual_return) order by m.injury_date desc) from public.medical_records m where m.club_id=cl and coachpro_medical_private.roster(cl,tm,m.player_id) and not exists(select 1 from coachpro_medical_private.cases x where x.legacy_id=m.id)),'[]'));
   end if;
   return v;
 end if;
 if action in ('assign','revoke_staff','report') then
   if not coach then raise exception 'Action réservée au coach autorisé' using errcode='42501'; end if;
   if action='assign' then
     -- An individual, verified, independent account is required; no automatic promotion of existing coaches/players.
     select p.id into target from public.profiles p join auth.users au on au.id=p.id where lower(au.email)=lower(trim(a->>'email')) and coachpro_medical_private.eligible(p.id);
     if target is null then raise exception 'Compte indépendant vérifié non disponible. Le kiné doit créer son propre compte.'; end if;
     if exists(select 1 from coachpro_medical_private.staff s where s.user_id=target and s.revoked_at is null and (s.club_id<>cl or s.team_id<>tm)) then raise exception 'Ce compte est déjà affecté à une autre équipe.'; end if;
     insert into coachpro_medical_private.staff(club_id,team_id,user_id,assigned_by) values(cl,tm,target,u)
      on conflict(club_id,team_id,user_id) do update set revoked_at=null,revoked_by=null,assigned_by=u,assigned_at=now()
      returning id into rid;
   elsif action='revoke_staff' then
     update coachpro_medical_private.staff set revoked_at=now(),revoked_by=u where id=(a->>'id')::uuid and club_id=cl and team_id=tm and revoked_at is null returning id into rid;
     if rid is null then raise exception 'Affectation introuvable'; end if;
   else
     pid:=(a->>'player_id')::uuid; if not coachpro_medical_private.roster(cl,tm,pid) then raise exception 'Joueuse hors équipe' using errcode='42501'; end if;
     txt:=trim(coalesce(a->>'reason','')); if length(txt) not between 1 and 1000 then raise exception 'Signalement sportif requis'; end if;
     insert into coachpro_medical_private.reports(club_id,team_id,player_id,reporter_id,reason) values(cl,tm,pid,u,txt) returning id into rid;
   end if;
   insert into coachpro_medical_private.audit(club_id,team_id,actor_id,action,target_id) values(cl,tm,u,action,rid);
   return jsonb_build_object('id',rid,'ok',true);
 end if;
 if not k then raise exception 'Action réservée au kinésithérapeute désigné' using errcode='42501'; end if;
 if action='review_report' then
   update coachpro_medical_private.reports set reviewed_at=now(),reviewed_by=u where id=(a->>'id')::uuid and club_id=cl and team_id=tm and coachpro_medical_private.roster(cl,tm,player_id) and reviewed_at is null returning id into rid;
   if rid is null then raise exception 'Signalement introuvable ou déjà traité'; end if;
 elsif action='create_case' then
   pid:=(a->>'player_id')::uuid;
   if not coachpro_medical_private.roster(cl,tm,pid) then raise exception 'Joueuse hors équipe' using errcode='42501'; end if;
   txt:=trim(coalesce(a->>'title',''));d:=(a->>'onset')::date;
   if length(txt) not between 1 and 200 or d is null or d>current_date then raise exception 'Intitulé et date de survenue valides requis'; end if;
   insert into public.medical_records(player_id,club_id,injury,injury_date,certificate_status,notes,updated_by)
   values(pid,cl,'Suivi médical professionnel',d,'non_fourni',null,u) returning id into iid;
   insert into coachpro_medical_private.cases(club_id,team_id,player_id,legacy_id,title,onset,created_by,updated_by)
   values(cl,tm,pid,iid,txt,d,u,u) returning id into rid;
 elsif action='adopt_legacy' then
   select * into legacy from public.medical_records m where m.id=(a->>'id')::uuid and m.club_id=cl and coachpro_medical_private.roster(cl,tm,m.player_id) for update;
   if not found or exists(select 1 from coachpro_medical_private.cases x where x.legacy_id=legacy.id) then raise exception 'Dossier historique inaccessible ou déjà repris'; end if;
   insert into coachpro_medical_private.cases(club_id,team_id,player_id,legacy_id,title,onset,assessment,expected_return,certificate_status,status,closed_at,created_by,updated_by)
   values(cl,tm,legacy.player_id,legacy.id,left(coalesce(nullif(legacy.injury,''),'Dossier historique'),200),coalesce(legacy.injury_date,current_date),coalesce(legacy.notes,''),case when legacy.expected_return>=coalesce(legacy.injury_date,current_date) then legacy.expected_return else null end,coalesce(legacy.certificate_status,'non_fourni'),case when legacy.actual_return is null then 'unavailable' else 'available' end,legacy.actual_return::timestamptz,u,u) returning id into rid;
 elsif action in ('detail','update_case','add_event','add_document','get_document') then
   select * into c from coachpro_medical_private.cases x where x.id=(a->>'id')::uuid and x.club_id=cl and x.team_id=tm and coachpro_medical_private.roster(cl,tm,x.player_id) for update;
   if not found then raise exception 'Dossier introuvable ou hors équipe' using errcode='42501'; end if;
   rid:=c.id;
   if action='detail' then
     insert into coachpro_medical_private.audit(club_id,team_id,actor_id,action,target_id) values(cl,tm,u,'read_case',rid);
     return jsonb_build_object('case',to_jsonb(c),'events',coalesce((select jsonb_agg(to_jsonb(e)||jsonb_build_object('author_name',coalesce(p.full_name,'Personnel médical')) order by e.event_date desc,e.created_at desc) from coachpro_medical_private.events e left join public.profiles p on p.id=e.author_id where e.case_id=c.id),'[]'),'documents',coalesce((select jsonb_agg(jsonb_build_object('id',f.id,'kind',f.kind,'file_name',f.file_name,'mime',f.mime,'bytes',octet_length(f.file_data),'created_at',f.created_at) order by f.created_at desc) from coachpro_medical_private.documents f where f.case_id=c.id),'[]'));
   elsif action='get_document' then
     select * into doc from coachpro_medical_private.documents f where f.id=(a->>'document_id')::uuid and f.case_id=c.id;
     if not found then raise exception 'Document inaccessible' using errcode='42501';end if;
     insert into coachpro_medical_private.audit(club_id,team_id,actor_id,action,target_id) values(cl,tm,u,'read_document',doc.id);
     return jsonb_build_object('id',doc.id,'mime',doc.mime,'file_name',doc.file_name,'data',encode(doc.file_data,'base64'));
   elsif action='add_document' then
     st:=a->>'kind';mime:=a->>'mime';txt:=trim(coalesce(a->>'file_name',''));
     if st not in ('certificate','exam','report','other') or mime not in ('application/pdf','image/jpeg','image/png') or length(txt) not between 1 and 160 or length(coalesce(a->>'data',''))>2796210 then raise exception 'Document invalide ou supérieur à 2 Mo';end if;
     raw:=decode(a->>'data','base64');
     if raw is null or octet_length(raw) not between 4 and 2097152 or not (
       (mime='application/pdf' and substring(raw from 1 for 5)=decode('255044462d','hex')) or
       (mime='image/jpeg' and substring(raw from 1 for 3)=decode('ffd8ff','hex')) or
       (mime='image/png' and substring(raw from 1 for 8)=decode('89504e470d0a1a0a','hex'))) then raise exception 'Format du document non reconnu';end if;
     insert into coachpro_medical_private.documents(case_id,kind,file_name,mime,file_data,uploaded_by) values(c.id,st,txt,mime,raw,u) returning id into rid;
   elsif action='update_case' then
     if c.closed_at is not null then raise exception 'Dossier clôturé : ajouter une correction au journal ou ouvrir un nouveau dossier.'; end if;
     if (a->>'expected_updated_at')::timestamptz is distinct from c.updated_at then raise exception 'Dossier modifié entre-temps : actualise avant de réessayer'; end if;
     txt:=trim(coalesce(a->>'title',''));new_status:=a->>'status';cert:=a->>'certificate_status';
     exp:=nullif(a->>'expected_return','')::date;nv:=nullif(a->>'next_visit','')::date;cd:=nullif(a->>'certificate_date','')::date;ce:=nullif(a->>'certificate_expiry','')::date;
     if length(txt) not between 1 and 200 or new_status not in ('unavailable','adapted','training','available') or cert not in ('non_fourni','recu','a_renouveler','non_requis') then raise exception 'Données de dossier invalides'; end if;
     if new_status='available' and (coalesce((a->>'ack_clearance')::boolean,false) is false or length(trim(coalesce(a->>'clearance_reference','')))<3 or cert not in ('recu','non_requis') or (ce is not null and ce<current_date)) then raise exception 'Retour complet : confirmation professionnelle, référence de décision et certificat valide ou déclaré non requis obligatoires'; end if;
     update coachpro_medical_private.cases set title=txt,body_region=left(coalesce(a->>'body_region',''),100),side=coalesce(a->>'side',''),
     circumstances=left(coalesce(a->>'circumstances',''),8000),assessment=left(coalesce(a->>'assessment',''),12000),clinical_plan=left(coalesce(a->>'clinical_plan',''),12000),
     status=new_status,sport_restrictions=left(coalesce(a->>'sport_restrictions',''),500),
     expected_return=exp,next_visit=nv,certificate_status=cert,certificate_date=cd,certificate_expiry=ce,
     clearance_reference=left(coalesce(a->>'clearance_reference',''),1000),updated_by=u,updated_at=clock_timestamp(),closed_at=case when new_status='available' then clock_timestamp() else null end
     where id=c.id;
     -- Only neutral availability fields are copied to the existing sports workflow.
     update public.medical_records set expected_return=exp,certificate_status=cert,actual_return=case when new_status='available' then current_date else null end,updated_by=u,updated_at=now() where id=c.legacy_id and club_id=cl and player_id=c.player_id;
     if c.status<>new_status then
       insert into coachpro_medical_private.events(case_id,event_date,kind,observations,author_id) values(c.id,current_date,'status',c.status||' → '||new_status,u);
     end if;
   else
     st:=a->>'kind';d:=(a->>'event_date')::date;
     if st not in ('assessment','treatment','rehab','test','referral','followup','correction') or d is null or d>current_date or d<c.onset or (c.closed_at is not null and st<>'correction') then raise exception 'Type ou date de séance invalide'; end if;
     if length(trim(coalesce(a->>'observations','')||coalesce(a->>'intervention','')||coalesce(a->>'response','')||coalesce(a->>'next_plan','')))=0 then raise exception 'Renseigne une observation ou un acte'; end if;
     insert into coachpro_medical_private.events(case_id,event_date,kind,pain,observations,intervention,response,next_plan,author_id)
     values(c.id,d,st,nullif(a->>'pain','')::int,left(coalesce(a->>'observations',''),8000),left(coalesce(a->>'intervention',''),8000),left(coalesce(a->>'response',''),8000),left(coalesce(a->>'next_plan',''),8000),u) returning id into rid;
   end if;
 else raise exception 'Action inconnue';
 end if;
 insert into coachpro_medical_private.audit(club_id,team_id,actor_id,action,target_id) values(cl,tm,u,action,rid);
 return jsonb_build_object('id',rid,'ok',true);
end
$$;
revoke all on all functions in schema coachpro_medical_private from public,anon,authenticated;
grant execute on function coachpro_medical_private.run(text,jsonb) to authenticated;
create function public.coachpro_medical(p_action text,p_args jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$
 select coachpro_medical_private.run(p_action,p_args)
$$;
revoke all on function public.coachpro_medical(text,jsonb) from public,anon,authenticated;
grant execute on function public.coachpro_medical(text,jsonb) to authenticated;

-- Coach clients receive availability fields, not clinical notes; only the medical RPC can write medical records.
revoke all on public.medical_records from public,anon,authenticated;
grant select(id,player_id,club_id,injury_date,expected_return,actual_return,certificate_status) on public.medical_records to authenticated;

create or replace function public.coachpro_create_backup(p_club uuid,p_team uuid,p_label text,p_kind text default 'manual')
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
  union all select 'medical_records',coalesce(jsonb_agg(to_jsonb(t) order by t.id),'[]') from (select id,player_id,club_id,injury_date,expected_return,actual_return,certificate_status from public.medical_records) t join roster r on r.id=t.player_id where t.club_id=p_club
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
