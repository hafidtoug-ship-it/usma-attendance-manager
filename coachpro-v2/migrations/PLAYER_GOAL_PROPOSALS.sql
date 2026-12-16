-- CoachPro: objectifs personnels proposés par les joueuses
-- À appliquer après revue et tests sur une base de staging.
-- N'altère aucune table ni donnée existante.

create table if not exists public.player_goal_proposals (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 160),
  details text not null default '' check (char_length(details) <= 2000),
  category text not null default 'other'
    check (category in ('technical','shooting','defense','physical','tactical','mental','other')),
  target_date date,
  created_at timestamptz not null default now(),
  constraint player_goal_proposals_scope_fk
    foreign key (club_id, team_id) references public.teams(club_id, id)
);

create table if not exists public.player_goal_proposal_reviews (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null unique references public.player_goal_proposals(id) on delete cascade,
  club_id uuid not null references public.clubs(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  decision text not null default 'pending'
    check (decision in ('pending','approved','revision_requested','rejected')),
  coach_observation text not null default '' check (char_length(coach_observation) <= 2000),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.player_goal_proposal_progress (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.player_goal_proposals(id) on delete cascade,
  club_id uuid not null references public.clubs(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  progress_percent integer not null check (progress_percent between 0 and 100),
  progress_note text not null default '' check (char_length(progress_note) <= 2000),
  created_at timestamptz not null default now()
);

create index if not exists player_goal_proposals_team_created_idx
  on public.player_goal_proposals(team_id, created_at desc);
create index if not exists player_goal_proposal_progress_proposal_idx
  on public.player_goal_proposal_progress(proposal_id, created_at desc);

alter table public.player_goal_proposals enable row level security;
alter table public.player_goal_proposal_reviews enable row level security;
alter table public.player_goal_proposal_progress enable row level security;

grant select, insert on public.player_goal_proposals to authenticated;
grant select, insert, update on public.player_goal_proposal_reviews to authenticated;
grant select, insert on public.player_goal_proposal_progress to authenticated;

drop policy if exists player_goal_proposals_select_own_or_staff on public.player_goal_proposals;
create policy player_goal_proposals_select_own_or_staff
on public.player_goal_proposals for select to authenticated
using (
  public.can_manage_team(team_id)
  or exists (
    select 1 from public.players p
    join public.team_members tm on tm.player_id = p.id
    where p.id = player_goal_proposals.player_id
      and p.auth_user_id = (select auth.uid())
      and p.club_id = player_goal_proposals.club_id
      and p.is_active is true
      and tm.team_id = player_goal_proposals.team_id
      and tm.member_role = 'player'
  )
);

drop policy if exists player_goal_proposals_insert_own on public.player_goal_proposals;
create policy player_goal_proposals_insert_own
on public.player_goal_proposals for insert to authenticated
with check (
  exists (
    select 1 from public.players p
    join public.team_members tm on tm.player_id = p.id
    where p.id = player_goal_proposals.player_id
      and p.auth_user_id = (select auth.uid())
      and p.club_id = player_goal_proposals.club_id
      and p.is_active is true
      and tm.team_id = player_goal_proposals.team_id
      and tm.member_role = 'player'
  )
);

drop policy if exists player_goal_proposal_reviews_select_own_or_staff on public.player_goal_proposal_reviews;
create policy player_goal_proposal_reviews_select_own_or_staff
on public.player_goal_proposal_reviews for select to authenticated
using (
  public.can_manage_team(team_id)
  or exists (
    select 1 from public.players p
    join public.team_members tm on tm.player_id = p.id
    where p.id = player_goal_proposal_reviews.player_id
      and p.auth_user_id = (select auth.uid())
      and p.club_id = player_goal_proposal_reviews.club_id
      and p.is_active is true
      and tm.team_id = player_goal_proposal_reviews.team_id
      and tm.member_role = 'player'
  )
);

drop policy if exists player_goal_proposal_reviews_manage_staff on public.player_goal_proposal_reviews;
create policy player_goal_proposal_reviews_manage_staff
on public.player_goal_proposal_reviews for all to authenticated
using (public.can_manage_team(team_id))
with check (
  public.can_manage_team(team_id)
  and reviewed_by = (select auth.uid())
  and exists (
    select 1 from public.player_goal_proposals p
    where p.id = player_goal_proposal_reviews.proposal_id
      and p.club_id = player_goal_proposal_reviews.club_id
      and p.team_id = player_goal_proposal_reviews.team_id
      and p.player_id = player_goal_proposal_reviews.player_id
  )
);

drop policy if exists player_goal_proposal_progress_select_own_or_staff on public.player_goal_proposal_progress;
create policy player_goal_proposal_progress_select_own_or_staff
on public.player_goal_proposal_progress for select to authenticated
using (
  public.can_manage_team(team_id)
  or exists (
    select 1 from public.players p
    join public.team_members tm on tm.player_id = p.id
    where p.id = player_goal_proposal_progress.player_id
      and p.auth_user_id = (select auth.uid())
      and p.club_id = player_goal_proposal_progress.club_id
      and p.is_active is true
      and tm.team_id = player_goal_proposal_progress.team_id
      and tm.member_role = 'player'
  )
);

drop policy if exists player_goal_proposal_progress_insert_own on public.player_goal_proposal_progress;
create policy player_goal_proposal_progress_insert_own
on public.player_goal_proposal_progress for insert to authenticated
with check (
  exists (
    select 1 from public.players p
    join public.team_members tm on tm.player_id = p.id
    join public.player_goal_proposals g on g.id = player_goal_proposal_progress.proposal_id
    where p.id = player_goal_proposal_progress.player_id
      and p.auth_user_id = (select auth.uid())
      and p.club_id = player_goal_proposal_progress.club_id
      and p.is_active is true
      and tm.team_id = player_goal_proposal_progress.team_id
      and tm.member_role = 'player'
      and g.player_id = p.id
      and g.club_id = player_goal_proposal_progress.club_id
      and g.team_id = player_goal_proposal_progress.team_id
  )
);
