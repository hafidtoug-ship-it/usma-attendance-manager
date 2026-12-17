drop policy if exists player_goal_updates_insert_own on public.player_development_goal_updates;
drop policy if exists player_goals_insert_own_proposal on public.player_development_goals;
drop policy if exists player_goals_update_own_revision on public.player_development_goals;

create or replace function public.create_player_development_goal(
  p_club_id uuid,
  p_team_id uuid,
  p_player_id uuid,
  p_title text,
  p_category text,
  p_baseline_value numeric,
  p_target_value numeric,
  p_direction text,
  p_unit text,
  p_due_date date,
  p_coach_note text
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_goal_id uuid;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if not public.can_manage_team(p_team_id) then
    raise exception 'Coach access required for this team' using errcode = '42501';
  end if;

  if p_direction not in ('increase', 'decrease')
     or (p_direction = 'increase' and p_target_value <= p_baseline_value)
     or (p_direction = 'decrease' and p_target_value >= p_baseline_value) then
    raise exception 'Target must be on the selected side of the baseline' using errcode = '22023';
  end if;

  if not exists (
    select 1
    from public.teams t
    join public.players p on p.club_id = t.club_id
    join public.team_members tm on tm.player_id = p.id and tm.team_id = t.id and tm.member_role = 'player'
    where t.id = p_team_id
      and t.club_id = p_club_id
      and p.id = p_player_id
      and p.is_active is true
  ) then
    raise exception 'Player is not an active member of this team' using errcode = '22023';
  end if;

  insert into public.player_development_goals (
    club_id, team_id, player_id, title, category, baseline_value, current_value,
    target_value, direction, unit, due_date, status, coach_note, created_by,
    updated_by, origin, proposal_status
  ) values (
    p_club_id, p_team_id, p_player_id, btrim(p_title), p_category,
    p_baseline_value, p_baseline_value, p_target_value, p_direction,
    coalesce(p_unit, ''), p_due_date, 'active', coalesce(p_coach_note, ''),
    v_user_id, v_user_id, 'coach', 'approved'
  )
  returning id into v_goal_id;

  insert into public.player_development_goal_updates (
    goal_id, club_id, team_id, player_id, previous_value, current_value,
    status, coach_note, event_type, recorded_by
  ) values (
    v_goal_id, p_club_id, p_team_id, p_player_id, null, p_baseline_value,
    'active', coalesce(p_coach_note, ''), 'created', v_user_id
  );

  return v_goal_id;
end;
$function$;

create or replace function public.record_player_development_goal_update(
  p_goal_id uuid,
  p_current_value numeric,
  p_status text,
  p_coach_note text
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_goal public.player_development_goals%rowtype;
  v_update_id uuid;
  v_user_id uuid := auth.uid();
  v_note text := coalesce(btrim(p_coach_note), '');
  v_event_type text;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_current_value is null then
    raise exception 'Evaluation value is required' using errcode = '22023';
  end if;

  if p_status not in ('active', 'achieved', 'paused', 'cancelled') then
    raise exception 'Invalid goal status' using errcode = '22023';
  end if;

  select * into v_goal
  from public.player_development_goals
  where id = p_goal_id
    and public.can_manage_team(team_id)
  for update;

  if not found then
    raise exception 'Goal not found or coach access denied' using errcode = '42501';
  end if;

  v_event_type := case
    when p_current_value is distinct from v_goal.current_value then 'updated'
    else 'coach_observation'
  end;

  update public.player_development_goals
  set current_value = p_current_value,
      status = p_status,
      coach_note = v_note,
      updated_by = v_user_id,
      updated_at = now()
  where id = v_goal.id;

  insert into public.player_development_goal_updates (
    goal_id, club_id, team_id, player_id, previous_value, current_value,
    status, coach_note, event_type, recorded_by
  ) values (
    v_goal.id, v_goal.club_id, v_goal.team_id, v_goal.player_id,
    v_goal.current_value, p_current_value, p_status, v_note,
    v_event_type, v_user_id
  )
  returning id into v_update_id;

  return v_update_id;
end;
$function$;

revoke all on function public.create_player_development_goal(uuid, uuid, uuid, text, text, numeric, numeric, text, text, date, text) from public, anon;
revoke all on function public.record_player_development_goal_update(uuid, numeric, text, text) from public, anon;
grant execute on function public.create_player_development_goal(uuid, uuid, uuid, text, text, numeric, numeric, text, text, date, text) to authenticated;
grant execute on function public.record_player_development_goal_update(uuid, numeric, text, text) to authenticated;
