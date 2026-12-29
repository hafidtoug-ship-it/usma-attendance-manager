-- Read-only schedule snapshot. RLS remains enforced: no service role, no writes, no existing table changes.
create function public.coachpro_offline_schedule(p_club_id uuid,p_team_id uuid,p_day date)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare u uuid:=auth.uid(); staff boolean; player_count integer; club_name text; team_name text;
  ss jsonb; gs jsonb; stamp bigint; start_day date; end_day date;
begin
  if u is null or p_club_id is null or p_team_id is null then
    raise exception 'Connexion requise' using errcode='42501';
  end if;
  if p_day is null or abs(p_day-(now() at time zone 'UTC')::date)>1 then
    raise exception 'Date locale invalide' using errcode='22023';
  end if;
  select c.name,t.name into club_name,team_name
    from public.teams t join public.clubs c on c.id=t.club_id
    where t.id=p_team_id and c.id=p_club_id and t.is_active and c.is_active;
  if club_name is null or team_name is null or not public.coachpro_notification_scope(p_club_id,p_team_id) then
    raise exception 'Équipe non autorisée' using errcode='42501';
  end if;
  staff:=public.can_manage_club_records(p_club_id,p_team_id);
  if not staff then
    select count(distinct p.id) into player_count from public.players p
      join public.team_members tm on tm.player_id=p.id
      where p.club_id=p_club_id and p.auth_user_id=u and p.is_active
      and tm.team_id=p_team_id and tm.member_role='player';
    if player_count<>1 then raise exception 'Fiche active unique requise' using errcode='42501'; end if;
  end if;
  start_day:=p_day; end_day:=p_day+14;
  select coalesce(jsonb_agg(jsonb_build_object('date',s.session_date::text,
    'time',case when s.session_time is null then null else to_char(s.session_time,'HH24:MI') end,
    'title',left(coalesce(nullif(s.session_type,''),'Séance'),100),'location',left(coalesce(s.session_location,''),140))
    order by s.session_date,s.session_time nulls last,s.id),'[]'::jsonb) into ss
  from (select id,session_date,session_time,session_type,session_location from public.sessions
    where club_id=p_club_id and team_id=p_team_id and session_date between start_day and end_day
    and (staff or coalesce(session_type,'') !~* '(réunion|reunion|staff)') order by session_date,session_time nulls last,id limit 201) s;
  with cal as (
    select w.workspace_data->'calendrier' entries from public.coachpro_workspace w
    where w.club_id=p_club_id and w.team_id=p_team_id and w.workspace_key='calendrier'
    order by w.updated_at desc,w.id desc limit 1
  ), upcoming as (
    select distinct x->>'date' as gdate,left(x->>'adv',100) as opponent,left(coalesce(x->>'lieu',''),100) as venue
    from cal cross join lateral jsonb_array_elements(case when jsonb_typeof(entries)='array' then entries else '[]'::jsonb end) x
    where x->>'date' in (select (start_day+i)::text from generate_series(0,14) i)
      and length(trim(coalesce(x->>'adv','')))>0
      and coalesce(x->>'nous','')='' and coalesce(x->>'eux','')=''
    order by gdate,opponent,venue limit 201
  )
  select coalesce(jsonb_agg(jsonb_build_object('date',gdate,'opponent',opponent,'venue',venue) order by gdate,opponent,venue),'[]'::jsonb)
    into gs from upcoming;
  if jsonb_array_length(ss)>200 or jsonb_array_length(gs)>200 then
    raise exception 'Programme trop volumineux pour une copie intégrale' using errcode='54000';
  end if;
  stamp:=floor(extract(epoch from now())*1000)::bigint;
  return jsonb_build_object('version',1,'owner',u,'club',p_club_id,'team',p_team_id,
    'role',case when staff then 'staff' else 'player' end,
    'club_name',left(club_name,120),'team_name',left(team_name,120),
    'created_at',stamp,'expires_at',stamp+86400000,'from_date',start_day::text,'to_date',end_day::text,
    'sessions',ss,'matches',gs);
end
$$;
revoke all on function public.coachpro_offline_schedule(uuid,uuid,date) from public,anon,authenticated;
grant execute on function public.coachpro_offline_schedule(uuid,uuid,date) to authenticated;
