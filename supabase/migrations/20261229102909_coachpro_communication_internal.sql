-- Communication interne indépendante : publications, destinataires, confirmations et archives.
-- Aucun changement des tables métier ou des politiques existantes.
create table public.coachpro_comm_posts (
 id uuid primary key,
 club_id uuid not null references public.clubs(id) on delete restrict,
 team_id uuid not null references public.teams(id) on delete restrict,
 audience text not null check(audience in ('staff','team','selection')),
 kind text not null check(kind in ('annonce','consigne','convocation','rappel')),
 title text not null check(char_length(btrim(title)) between 1 and 150),
 body text not null check(char_length(btrim(body)) between 1 and 4000),
 priority text not null default 'normal' check(priority in ('normal','urgent')),
 event_date date check(event_date between date '2000-01-01' and date '2100-12-31'),
 event_time time(0),
 event_place text not null default '' check(char_length(event_place)<=180),
 selected_player_ids uuid[] not null default '{}'::uuid[],
 created_by uuid not null default auth.uid(),
 created_at timestamptz not null default clock_timestamp(),
 constraint comm_post_selection check (
   (audience='selection' and cardinality(selected_player_ids) between 1 and 100)
   or (audience in ('staff','team') and cardinality(selected_player_ids)=0)),
 constraint comm_post_event check ((kind not in ('convocation','rappel') or event_date is not null) and (event_time is null or event_date is not null)),
 constraint comm_post_staff_kind check (audience<>'staff' or kind<>'convocation')
);
create index comm_posts_scope on public.coachpro_comm_posts(club_id,team_id,created_at desc,id);

create table public.coachpro_comm_targets (
 post_id uuid not null references public.coachpro_comm_posts(id) on delete restrict,
 club_id uuid not null,
 team_id uuid not null,
 player_id uuid not null,
 player_name text not null,
 linked_at_send boolean not null,
 primary key(post_id,player_id)
);
create index comm_targets_scope on public.coachpro_comm_targets(club_id,team_id,player_id,post_id);

create table public.coachpro_comm_events (
 id uuid primary key,
 post_id uuid not null references public.coachpro_comm_posts(id) on delete restrict,
 club_id uuid not null,
 team_id uuid not null,
 player_id uuid,
 action text not null check(action in ('read','accept','decline')),
 actor_id uuid not null default auth.uid(),
 created_at timestamptz not null default clock_timestamp(),
 check(player_id is not null or action='read')
);
create index comm_events_scope on public.coachpro_comm_events(club_id,team_id,post_id,created_at,id);
create unique index comm_one_read on public.coachpro_comm_events(post_id,actor_id) where action='read';

create table public.coachpro_comm_archives (
 post_id uuid primary key references public.coachpro_comm_posts(id) on delete restrict,
 club_id uuid not null,
 team_id uuid not null,
 archived_by uuid not null default auth.uid(),
 archived_at timestamptz not null default clock_timestamp()
);
create index comm_archives_scope on public.coachpro_comm_archives(club_id,team_id);

alter table public.coachpro_comm_posts enable row level security;
alter table public.coachpro_comm_targets enable row level security;
alter table public.coachpro_comm_events enable row level security;
alter table public.coachpro_comm_archives enable row level security;
revoke all on public.coachpro_comm_posts,public.coachpro_comm_targets,public.coachpro_comm_events,public.coachpro_comm_archives from public,anon,authenticated;
-- The array used to create the target snapshot is not readable by clients.
grant select (id,club_id,team_id,audience,kind,title,body,priority,event_date,event_time,event_place,created_by,created_at)
 on public.coachpro_comm_posts to authenticated;
grant insert (id,club_id,team_id,audience,kind,title,body,priority,event_date,event_time,event_place,selected_player_ids)
 on public.coachpro_comm_posts to authenticated;
grant select on public.coachpro_comm_targets,public.coachpro_comm_events,public.coachpro_comm_archives to authenticated;
grant insert (id,post_id,club_id,team_id,player_id,action) on public.coachpro_comm_events to authenticated;
grant insert (post_id,club_id,team_id) on public.coachpro_comm_archives to authenticated;

-- Current account must be tied to the actual active player and team's membership.
-- These lookups use existing SELECT policies and run with invoker privileges.
create policy comm_targets_read on public.coachpro_comm_targets for select to authenticated using (
 public.can_manage_club_records(club_id,team_id)
 or exists (
   select 1 from public.players p join public.team_members tm on tm.player_id=p.id
   where p.id=coachpro_comm_targets.player_id and p.club_id=coachpro_comm_targets.club_id
     and p.auth_user_id=(select auth.uid()) and p.is_active
     and tm.team_id=coachpro_comm_targets.team_id and tm.member_role='player'
 )
);
create policy comm_posts_read on public.coachpro_comm_posts for select to authenticated using (
 public.can_manage_club_records(club_id,team_id)
 or (audience<>'staff' and exists(
   select 1 from public.coachpro_comm_targets t where t.post_id=coachpro_comm_posts.id
     and t.club_id=coachpro_comm_posts.club_id and t.team_id=coachpro_comm_posts.team_id
 ))
);
create policy comm_posts_publish on public.coachpro_comm_posts for insert to authenticated with check (
 created_by=(select auth.uid()) and public.can_manage_club_records(club_id,team_id)
);
create policy comm_archives_read on public.coachpro_comm_archives for select to authenticated using (
 public.can_manage_club_records(club_id,team_id)
 or exists(select 1 from public.coachpro_comm_targets t where t.post_id=coachpro_comm_archives.post_id
  and t.club_id=coachpro_comm_archives.club_id and t.team_id=coachpro_comm_archives.team_id)
);
create policy comm_archives_insert on public.coachpro_comm_archives for insert to authenticated with check (
 archived_by=(select auth.uid()) and public.can_manage_club_records(club_id,team_id)
 and exists(select 1 from public.coachpro_comm_posts p where p.id=coachpro_comm_archives.post_id
   and p.club_id=coachpro_comm_archives.club_id and p.team_id=coachpro_comm_archives.team_id)
);
create policy comm_events_read on public.coachpro_comm_events for select to authenticated using (
 public.can_manage_club_records(club_id,team_id) or
 (actor_id=(select auth.uid()) and exists(
   select 1 from public.coachpro_comm_targets t where t.post_id=coachpro_comm_events.post_id
    and t.club_id=coachpro_comm_events.club_id and t.team_id=coachpro_comm_events.team_id
    and t.player_id=coachpro_comm_events.player_id
 ))
);
create policy comm_events_insert on public.coachpro_comm_events for insert to authenticated with check (
 actor_id=(select auth.uid())
 and not exists (select 1 from public.coachpro_comm_archives a where a.post_id=coachpro_comm_events.post_id)
 and exists (select 1 from public.coachpro_comm_posts p where p.id=coachpro_comm_events.post_id
   and p.club_id=coachpro_comm_events.club_id and p.team_id=coachpro_comm_events.team_id
   and (
     (p.audience='staff' and coachpro_comm_events.player_id is null and coachpro_comm_events.action='read'
       and public.can_manage_club_records(p.club_id,p.team_id))
     or (p.audience<>'staff' and coachpro_comm_events.player_id is not null
       and (coachpro_comm_events.action='read' or p.kind='convocation')
       and exists(select 1 from public.coachpro_comm_targets t
          join public.players pl on pl.id=t.player_id
          join public.team_members tm on tm.player_id=pl.id
          where t.post_id=p.id and t.club_id=p.club_id and t.team_id=p.team_id
            and t.player_id=coachpro_comm_events.player_id and pl.club_id=p.club_id
            and pl.auth_user_id=(select auth.uid()) and pl.is_active
            and tm.team_id=p.team_id and tm.member_role='player')
     )
   )
 )
);

-- Private trigger is the only writer of recipient snapshots. It cannot be called through the API.
create schema coachpro_comm_private;
revoke all on schema coachpro_comm_private from public,anon,authenticated;
create function coachpro_comm_private.snapshot_targets() returns trigger
language plpgsql security definer set search_path='' as $$
declare inserted_count integer;
begin
 if auth.uid() is null or new.created_by<>auth.uid() or not public.can_manage_club_records(new.club_id,new.team_id) then
   raise exception 'Publication non autorisée' using errcode='42501';
 end if;
 if new.audience='staff' then return new; end if;
 insert into public.coachpro_comm_targets(post_id,club_id,team_id,player_id,player_name,linked_at_send)
 select distinct new.id,new.club_id,new.team_id,p.id,p.full_name,p.auth_user_id is not null
 from public.team_members tm join public.players p on p.id=tm.player_id
 where tm.team_id=new.team_id and tm.member_role='player' and p.club_id=new.club_id and p.is_active
   and (new.audience='team' or p.id=any(new.selected_player_ids));
 get diagnostics inserted_count=row_count;
 if inserted_count=0 or (new.audience='selection' and inserted_count<>cardinality(new.selected_player_ids)) then
   raise exception 'Destinataires invalides ou hors équipe : actualise l’effectif' using errcode='23514';
 end if;
 return new;
end;
$$;
revoke all on function coachpro_comm_private.snapshot_targets() from public,anon,authenticated;
create trigger comm_snapshot_targets after insert on public.coachpro_comm_posts for each row execute function coachpro_comm_private.snapshot_targets();

-- Serialiser une réponse et l'archivage pour interdire une nouvelle réponse après retrait.
create function coachpro_comm_private.lock_post() returns trigger
language plpgsql security definer set search_path='' as $$
declare p public.coachpro_comm_posts%rowtype;
begin
 if auth.uid() is null then raise exception 'Connexion requise' using errcode='42501'; end if;
 select * into p from public.coachpro_comm_posts where id=new.post_id and club_id=new.club_id and team_id=new.team_id for update;
 if not found then raise exception 'Publication non accessible' using errcode='42501'; end if;
 if tg_table_name='coachpro_comm_archives' then
   if not public.can_manage_club_records(p.club_id,p.team_id) then raise exception 'Publication non accessible' using errcode='42501'; end if;
 else
   if not (p.audience='staff' and new.player_id is null and public.can_manage_club_records(p.club_id,p.team_id)
     or p.audience<>'staff' and exists(select 1 from public.coachpro_comm_targets t join public.players pl on pl.id=t.player_id
       join public.team_members tm on tm.player_id=pl.id where t.post_id=p.id and t.player_id=new.player_id
       and t.club_id=p.club_id and t.team_id=p.team_id and pl.club_id=p.club_id and pl.auth_user_id=auth.uid()
       and pl.is_active and tm.team_id=p.team_id and tm.member_role='player')) then
     raise exception 'Publication non accessible' using errcode='42501';
   end if;
   if exists(select 1 from public.coachpro_comm_archives a where a.post_id=p.id) then
     raise exception 'Publication archivée' using errcode='23514';
   end if;
 end if;
 return new;
end;
$$;
revoke all on function coachpro_comm_private.lock_post() from public,anon,authenticated;
create trigger comm_event_lock before insert on public.coachpro_comm_events for each row execute function coachpro_comm_private.lock_post();
create trigger comm_archive_lock before insert on public.coachpro_comm_archives for each row execute function coachpro_comm_private.lock_post();
comment on table public.coachpro_comm_posts is 'Publications internes, contenu immutable ; destinataires figés à l’envoi. Les archives conservent le message.';
