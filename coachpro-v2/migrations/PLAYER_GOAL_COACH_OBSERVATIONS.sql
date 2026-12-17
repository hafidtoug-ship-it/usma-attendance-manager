-- Add dated coach observations to the existing individual-goal update history.
-- Additive only: keeps all existing rows and policies intact.
begin;

alter table public.player_development_goal_updates
  drop constraint if exists player_development_goal_updates_event_type_check;

alter table public.player_development_goal_updates
  add constraint player_development_goal_updates_event_type_check
  check (event_type in ('created', 'updated', 'coach_observation')) not valid;

alter table public.player_development_goal_updates
  validate constraint player_development_goal_updates_event_type_check;

commit;
