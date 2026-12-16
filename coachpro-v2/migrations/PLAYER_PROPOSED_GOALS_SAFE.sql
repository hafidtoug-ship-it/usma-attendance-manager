-- CoachPro: player-proposed individual goals (additive migration)
-- Applied to the production project after schema and RLS review on 2026-12-16.
-- Existing goals remain coach-originated and are treated as already approved.

begin;

alter table public.player_development_goals
  add column if not exists origin text not null default 'coach',
  add column if not exists proposal_status text not null default 'approved';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.player_development_goals'::regclass
      and conname = 'player_development_goals_origin_check'
  ) then
    alter table public.player_development_goals
      add constraint player_development_goals_origin_check
      check (origin in ('coach','player')) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.player_development_goals'::regclass
      and conname = 'player_development_goals_proposal_status_check'
  ) then
    alter table public.player_development_goals
      add constraint player_development_goals_proposal_status_check
      check (proposal_status in ('pending','approved','revision_requested','rejected')) not valid;
  end if;
end $$;

alter table public.player_development_goals
  validate constraint player_development_goals_origin_check;
alter table public.player_development_goals
  validate constraint player_development_goals_proposal_status_check;

alter table public.player_development_goal_updates
  add column if not exists player_note text not null default '';

-- Additive INSERT policy: a player can only submit a pending proposal for
-- their own active player record and a team where they are an active member.
drop policy if exists player_goals_insert_own_proposal on public.player_development_goals;
create policy player_goals_insert_own_proposal
on public.player_development_goals
for insert to authenticated
with check (
  origin = 'player'
  and proposal_status = 'pending'
  and created_by = (select auth.uid())
  and updated_by = (select auth.uid())
  and exists (
    select 1
    from public.players p
    join public.team_members tm on tm.player_id = p.id
    join public.teams t on t.id = tm.team_id
    where p.id = player_development_goals.player_id
      and p.auth_user_id = (select auth.uid())
      and p.is_active is true
      and p.club_id = player_development_goals.club_id
      and tm.team_id = player_development_goals.team_id
      and tm.member_role = 'player'
      and t.club_id = player_development_goals.club_id
    )
);

-- A player may edit only their own proposal after the coach requested a revision.
-- The row remains private to its owner; the new status must return to pending.
drop policy if exists player_goals_update_own_revision on public.player_development_goals;
create policy player_goals_update_own_revision
on public.player_development_goals
for update to authenticated
using (
  origin = 'player'
  and proposal_status = 'revision_requested'
  and exists (
    select 1 from public.players p
    join public.team_members tm on tm.player_id = p.id
    where p.id = player_development_goals.player_id
      and p.auth_user_id = (select auth.uid())
      and p.is_active is true
      and p.club_id = player_development_goals.club_id
      and tm.team_id = player_development_goals.team_id
      and tm.member_role = 'player'
  )
)
with check (
  origin = 'player'
  and proposal_status = 'pending'
  and created_by = (select auth.uid())
  and updated_by = (select auth.uid())
  and exists (
    select 1 from public.players p
    join public.team_members tm on tm.player_id = p.id
    where p.id = player_development_goals.player_id
      and p.auth_user_id = (select auth.uid())
      and p.is_active is true
      and p.club_id = player_development_goals.club_id
      and tm.team_id = player_development_goals.team_id
      and tm.member_role = 'player'
  )
);

-- A player may submit progress only against an approved goal belonging to
-- their own active player record. Coach updates remain governed by the
-- existing staff INSERT policy.
drop policy if exists player_goal_updates_insert_own on public.player_development_goal_updates;
create policy player_goal_updates_insert_own
on public.player_development_goal_updates
for insert to authenticated
with check (
  recorded_by = (select auth.uid())
  and event_type = 'updated'
  and exists (
    select 1
    from public.players p
    join public.team_members tm on tm.player_id = p.id
    join public.player_development_goals g
      on g.id = player_development_goal_updates.goal_id
    where p.id = player_development_goal_updates.player_id
      and p.auth_user_id = (select auth.uid())
      and p.is_active is true
      and p.club_id = player_development_goal_updates.club_id
      and tm.team_id = player_development_goal_updates.team_id
      and tm.member_role = 'player'
      and g.player_id = p.id
      and g.club_id = player_development_goal_updates.club_id
      and g.team_id = player_development_goal_updates.team_id
      and g.origin in ('coach','player')
      and g.proposal_status = 'approved'
    )
);

commit;
