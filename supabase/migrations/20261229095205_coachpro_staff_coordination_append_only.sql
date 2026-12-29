-- Additive, append-only staff coordination. No changes to existing tables or policies.
create table public.coachpro_staff_revisions (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete restrict,
  team_id uuid not null references public.teams(id) on delete restrict,
  entry_id uuid not null,
  revision integer not null check (revision between 1 and 10000),
  kind text not null check (kind in ('role','mission','meeting','decision')),
  title text not null check (char_length(btrim(title)) between 1 and 150),
  assignee text not null default '' check (char_length(assignee) <= 100),
  domain text not null check (domain in ('technique','tactique','physique','video','scouting','organisation','autre')),
  priority text not null default 'normal' check (priority in ('low','normal','high')),
  due_date date check (due_date between date '2000-01-01' and date '2100-12-31'),
  status text not null check (status in ('planned','in_progress','done','cancelled','archived','active','inactive')),
  details text not null default '' check (char_length(details) <= 2500),
  outcome text not null default '' check (char_length(outcome) <= 2500),
  parent_id uuid,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default clock_timestamp(),
  constraint staff_entry_revision_unique unique (team_id,entry_id,revision),
  constraint staff_kind_status check (
    (kind='role' and status in ('active','inactive','archived')) or
    (kind='meeting' and status in ('planned','done','cancelled','archived')) or
    (kind in ('mission','decision') and status in ('planned','in_progress','done','cancelled','archived'))
  ),
  constraint staff_required_fields check (
    (kind='meeting' or char_length(btrim(assignee))>0)
    and (kind='role' or due_date is not null)
    and (kind<>'meeting' or status<>'done' or char_length(btrim(outcome))>0)
  ),
  constraint staff_parent_valid check (
    parent_id is null or (kind in ('mission','decision') and parent_id<>entry_id)
  )
);
create index staff_revisions_scope_order on public.coachpro_staff_revisions(club_id,team_id,created_at desc,id);
alter table public.coachpro_staff_revisions enable row level security;
revoke all on public.coachpro_staff_revisions from anon, authenticated, public;
grant select on public.coachpro_staff_revisions to authenticated;
grant insert (club_id,team_id,entry_id,revision,kind,title,assignee,domain,priority,due_date,status,details,outcome,parent_id)
  on public.coachpro_staff_revisions to authenticated;
create policy staff_revisions_select on public.coachpro_staff_revisions
  for select to authenticated using (public.can_manage_club_records(club_id,team_id));
create policy staff_revisions_insert on public.coachpro_staff_revisions
  for insert to authenticated with check (created_by=(select auth.uid()) and public.can_manage_club_records(club_id,team_id));

-- Invoker rights: the trigger cannot expose or read another club's records.
create function public.coachpro_staff_revision_guard() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare previous public.coachpro_staff_revisions%rowtype;
declare parent_kind text;
begin
  if auth.uid() is null or not public.can_manage_club_records(new.club_id,new.team_id) then
    raise exception 'Accès staff refusé' using errcode='42501';
  end if;
  select * into previous from public.coachpro_staff_revisions
    where club_id=new.club_id and team_id=new.team_id and entry_id=new.entry_id
    order by revision desc limit 1;
  if found then
    if new.revision<>previous.revision+1 or new.kind<>previous.kind then
      raise exception 'Version modifiée : actualise le dossier' using errcode='40001';
    end if;
  elsif new.revision<>1 then
    raise exception 'Première version attendue' using errcode='23514';
  end if;
  if new.parent_id is not null then
    select kind into parent_kind from public.coachpro_staff_revisions
      where club_id=new.club_id and team_id=new.team_id and entry_id=new.parent_id
      order by revision desc limit 1;
    if not found or (new.kind='decision' and parent_kind<>'meeting')
         or (new.kind='mission' and parent_kind not in ('meeting','decision')) then
      raise exception 'Dossier lié non autorisé' using errcode='23514';
    end if;
  end if;
  new.created_by=auth.uid();
  new.created_at=clock_timestamp();
  return new;
end;
$$;
revoke all on function public.coachpro_staff_revision_guard() from public,anon,authenticated;
create trigger staff_revision_guard before insert on public.coachpro_staff_revisions
  for each row execute function public.coachpro_staff_revision_guard();
comment on table public.coachpro_staff_revisions is 'Coach TOUG Pro : journal de versions du staff, partagé uniquement avec les responsables autorisés du club et de l’équipe. Aucun effacement depuis le client.';
