-- Additive scope fixes, preserve all histories and existing RPC signatures.
CREATE OR REPLACE FUNCTION public.coachpro_notifications(p_club_id uuid, p_team_id uuid, p_day date)
 RETURNS TABLE(notice_key text, category text, title text, detail text, due text, priority boolean, destination text, is_read boolean)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare is_staff boolean; own_player uuid; player_count integer;
begin
  if p_day is null or abs(p_day-(now() at time zone 'UTC')::date)>1 then
    raise exception 'Date locale invalide' using errcode='22023';
  end if;
  if not public.coachpro_notification_scope(p_club_id,p_team_id) then
    raise exception 'Equipe non autorisee' using errcode='42501';
  end if;
  is_staff := public.can_manage_club_records(p_club_id,p_team_id);
  if not is_staff then
    select count(*), min(p.id::text)::uuid into player_count, own_player
    from public.players p join public.team_members tm on tm.player_id=p.id
    where p.club_id=p_club_id and p.auth_user_id=auth.uid() and p.is_active
      and tm.team_id=p_team_id and tm.member_role='player';
    if player_count<>1 then raise exception 'Fiche active unique requise' using errcode='42501'; end if;
  end if;
  return query
  with posts as (
    select p.id,p.audience,p.kind,p.title,p.priority,p.event_date,p.event_time,p.event_place,p.created_by,p.created_at
    from public.coachpro_comm_posts p
    where p.club_id=p_club_id and p.team_id=p_team_id
      and (is_staff or (p.audience<>'staff' and exists(
        select 1 from public.coachpro_comm_targets t where t.post_id=p.id and t.club_id=p_club_id
        and t.team_id=p_team_id and t.player_id=own_player)))
      and not exists(select 1 from public.coachpro_comm_archives a where a.post_id=p.id and a.club_id=p_club_id and a.team_id=p_team_id)
  ), latest_staff as (
    select distinct on (r.entry_id) r.entry_id,r.id,r.kind,r.title,r.priority,r.due_date,r.status
    from public.coachpro_staff_revisions r where is_staff and r.club_id=p_club_id and r.team_id=p_team_id
    order by r.entry_id,r.revision desc
  ), cal as (
    select w.workspace_data->'calendrier' as entries from public.coachpro_workspace w
    where w.club_id=p_club_id and w.team_id=p_team_id and w.workspace_key='calendrier'
    order by w.updated_at desc,w.id desc limit 1
  ), calendar_games as (
    select distinct on (x->>'id') x
    from cal cross join lateral jsonb_array_elements(case when jsonb_typeof(entries)='array' then entries else '[]'::jsonb end) x
    where x->>'id' ~ '^[a-zA-Z0-9_-]{1,80}$' and length(trim(coalesce(x->>'adv','')))>0
      and x->>'date' in (p_day::text,(p_day+1)::text,(p_day+2)::text,(p_day+3)::text)
      and coalesce(x->>'nous','') in ('','0') and coalesce(x->>'eux','') in ('','0')
    order by x->>'id',x->>'date',x->>'adv'
  ), feed(k,cat,t,descr,d,urgent,dest) as (
    select 'post:'||p.id||':new','communication',p.title,
      case when p.kind='convocation' then 'Nouvelle convocation : consulte le message et réponds si nécessaire.'
      when p.kind='consigne' then 'Nouvelle consigne à consulter.' when p.kind='rappel' then 'Nouveau rappel publié.' else 'Nouvelle annonce à consulter.' end,
      p.created_at::date::text,p.priority='urgent','commcenter'
    from posts p where p.created_at>=now()-interval '30 days' and p.created_by<>auth.uid()
      and not exists(select 1 from public.coachpro_comm_events e where e.post_id=p.id and e.actor_id=auth.uid()
        and e.club_id=p_club_id and e.team_id=p_team_id)
    union all
    select 'post:'||p.id||':due:'||p.event_date||':'||case when p.event_date=p_day then 'today' else 'eve' end,
      case when p.kind='convocation' then 'convocation' else 'communication' end,
      p.title, concat_ws(' · ',case when p.event_date=p_day then 'Aujourd’hui' else 'Demain' end,
        case when p.event_time is not null then to_char(p.event_time,'HH24:MI') end,nullif(p.event_place,''),
        case when p.kind='convocation' and not is_staff and not exists(
          select 1 from public.coachpro_comm_events e where e.club_id=p_club_id and e.team_id=p_team_id
          and e.post_id=p.id and e.actor_id=auth.uid() and e.player_id=own_player and e.action in ('accept','decline')
        ) then 'Réponse attendue' end),
      p.event_date::text,p.priority='urgent' or p.event_date=p_day,'commcenter'
    from posts p where p.event_date in (p_day,p_day+1)
    union all
    select 'session:'||s.id||':'||s.session_date||':'||coalesce(to_char(s.session_time,'HH24MI'),'none')||':'||case when s.session_date=p_day then 'today' else 'eve' end,
      'planning',left(coalesce(nullif(s.session_type,''),'Séance programmée'),150),
      concat_ws(' · ',case when s.session_date=p_day then 'Aujourd’hui' else 'Demain' end,
        case when s.session_time is not null then to_char(s.session_time,'HH24:MI') end,nullif(left(s.session_location,180),'')),
      s.session_date::text,s.session_date=p_day,case when is_staff then 'planning' else 'moi' end
    from public.sessions s where s.club_id=p_club_id and s.team_id=p_team_id and s.session_date in (p_day,p_day+1)
      and (is_staff or coalesce(s.session_type,'') !~* '(réunion|reunion|staff)')
    union all
    select 'game:'||(x->>'id')||':'||(x->>'date')||':'||case when x->>'date'=p_day::text then 'today' else 'soon' end,
      'match','Match contre '||left(x->>'adv',120),concat_ws(' · ',case when x->>'date'=p_day::text then 'Aujourd’hui' else 'Prochaine rencontre' end,nullif(left(x->>'lieu',100),'')),
      x->>'date',x->>'date'=p_day::text,case when is_staff then 'calendrier' else 'equipe' end
    from calendar_games
    union all
    select 'staff:'||r.id||':'||r.due_date||':'||case when r.due_date<p_day then 'late' when r.due_date=p_day then 'today' else 'eve' end,
      'staff',r.title,case when r.due_date<p_day then 'Échéance dépassée' when r.due_date=p_day then 'Échéance aujourd’hui' else 'Échéance demain' end,
      r.due_date::text,r.priority='high' or r.due_date<=p_day,'staffcenter'
    from latest_staff r where r.status in ('planned','in_progress') and r.due_date between p_day-30 and p_day+1
  )
  select f.k,f.cat,f.t,f.descr,f.d,f.urgent,f.dest,(r.notice_key is not null)
  from feed f left join public.coachpro_notification_receipts r on r.notice_key=f.k
      and r.user_id=auth.uid() and r.club_id=p_club_id and r.team_id=p_team_id
  order by (r.notice_key is not null),f.urgent desc,f.d desc,f.k
  limit 500;
end;
$function$;

CREATE OR REPLACE FUNCTION public.coachpro_offline_schedule(p_club_id uuid, p_team_id uuid, p_day date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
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
      and coalesce(x->>'nous','') in ('','0') and coalesce(x->>'eux','') in ('','0')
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
$function$;

ALTER POLICY sessions_select_own_team_schedule ON public.sessions USING (coalesce(session_type,'') !~* '(réunion|reunion|staff)' AND EXISTS (SELECT 1 FROM public.players p JOIN public.team_members tm ON tm.player_id=p.id WHERE p.auth_user_id=(SELECT auth.uid()) AND p.is_active AND p.club_id=sessions.club_id AND tm.team_id=sessions.team_id AND tm.member_role='player'));
