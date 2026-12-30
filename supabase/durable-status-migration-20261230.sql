-- Executed during finalisation 2026-12-30; do not rerun production migrations. Test script rolls back.
SET LOCAL lock_timeout='5s';
LOCK TABLE public.attendance,public.match_player_stats IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE snap jsonb; h text;
BEGIN
 SELECT payload,sha256 INTO STRICT snap,h FROM coachpro_audit_private.repair_snapshots WHERE operation='before_participation_status_20261230';
 IF h IS DISTINCT FROM encode(sha256(convert_to(snap::text,'UTF8')),'hex') OR (SELECT jsonb_agg(to_jsonb(a) ORDER BY a.id) FROM public.attendance a) IS DISTINCT FROM snap->'attendance' OR (SELECT jsonb_agg(to_jsonb(a) ORDER BY a.id) FROM public.match_player_stats a) IS DISTINCT FROM snap->'match_player_stats' THEN RAISE EXCEPTION 'Backup no longer matches production, stop'; END IF;
END $$;
ALTER TABLE public.attendance ADD CONSTRAINT attendance_status_v2_check CHECK(status IN ('present','absent_unjustified','absent_justified','late','injured','absent_under_review')) NOT VALID;
ALTER TABLE public.attendance VALIDATE CONSTRAINT attendance_status_v2_check;
ALTER TABLE public.attendance DROP CONSTRAINT attendance_status_check;
ALTER TABLE public.attendance RENAME CONSTRAINT attendance_status_v2_check TO attendance_status_check;
ALTER TABLE public.match_player_stats ADD COLUMN participation_status text;
ALTER TABLE public.match_player_stats ADD CONSTRAINT match_player_stats_participation_check CHECK(participation_status IS NULL OR participation_status IN ('played','not_played')) NOT VALID;
ALTER TABLE public.match_player_stats VALIDATE CONSTRAINT match_player_stats_participation_check;
ALTER TABLE public.match_player_stats ADD CONSTRAINT match_player_stats_npj_zero_check CHECK(participation_status IS DISTINCT FROM 'not_played' OR (points=0 AND fouls=0 AND rebounds=0 AND assists=0 AND steals=0 AND turnovers=0 AND coalesce(two_point_made,0)=0 AND coalesce(two_point_attempted,0)=0 AND coalesce(three_point_made,0)=0 AND coalesce(three_point_attempted,0)=0 AND coalesce(free_throw_made,0)=0 AND coalesce(free_throw_attempted,0)=0 AND coalesce(offensive_rebounds,0)=0 AND coalesce(defensive_rebounds,0)=0 AND coalesce(blocks,0)=0 AND coalesce(minutes_played,0)=0)) NOT VALID;
ALTER TABLE public.match_player_stats VALIDATE CONSTRAINT match_player_stats_npj_zero_check;
DO $$
DECLARE f record; original text; revised text; pattern text; replacement text;
BEGIN
 FOR f IN SELECT p.oid,p.proname FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname IN ('apply_approved_absence_justification','keep_approved_absence_status','save_team_attendance_sheet','get_my_team_top_scorers') LOOP
  original:=pg_get_functiondef(f.oid);revised:=original;
  IF f.proname='apply_approved_absence_justification' THEN
   revised:=replace(revised, 'attendance.status in (''absent_unjustified'',''absent_justified'')','attendance.status in (''absent_unjustified'',''absent_justified'',''absent_under_review'')');
  ELSIF f.proname='keep_approved_absence_status' THEN
   revised:=replace(revised, 'new.status = ''absent_unjustified''','new.status in (''absent_unjustified'',''absent_under_review'')');
  ELSIF f.proname='save_team_attendance_sheet' THEN
   revised:=replace(revised, 'if v_status not in (''present'', ''late'', ''injured'', ''absent_justified'', ''absent_unjustified'')','if v_status is null or v_status not in (''present'', ''late'', ''injured'', ''absent_justified'', ''absent_unjustified'', ''absent_under_review'')');
   pattern:=$old$  select s.id into v_session_id
  from public.sessions s
  where s.team_id = p_team_id
    and s.session_date = p_session_date
  order by s.created_at desc nulls last
  limit 1;$old$;
   replacement:=$new$  if (select count(*) from public.sessions s where s.team_id=p_team_id and s.club_id=v_club_id and s.session_date=p_session_date and s.session_type=v_type)>1 then
    raise exception 'Plusieurs séances correspondent : utilise le sélecteur de séance dans la version actuelle.';
  end if;
  select s.id into v_session_id
  from public.sessions s
  where s.team_id=p_team_id and s.club_id=v_club_id and s.session_date=p_session_date and s.session_type=v_type;
  if v_session_id is null and exists(select 1 from public.sessions s where s.team_id=p_team_id and s.club_id=v_club_id and s.session_date=p_session_date) then
    raise exception 'Une autre séance existe à cette date : utilise le sélecteur de séance.';
  end if;$new$;
   IF position(pattern IN revised)=0 THEN RAISE EXCEPTION 'Legacy attendance selection changed'; END IF;
   revised:=replace(revised,pattern,replacement);
  ELSIF f.proname='get_my_team_top_scorers' THEN
   revised:=replace(revised,'AND st.club_id=v_club_id) s ON s.player_id=p.id','AND st.club_id=v_club_id AND (st.participation_status=''played'' OR (st.participation_status IS DISTINCT FROM ''not_played'' AND (st.points>0 OR st.fouls>0 OR st.rebounds>0 OR st.assists>0 OR st.steals>0 OR st.turnovers>0 OR coalesce(st.two_point_made,0)>0 OR coalesce(st.two_point_attempted,0)>0 OR coalesce(st.three_point_made,0)>0 OR coalesce(st.three_point_attempted,0)>0 OR coalesce(st.free_throw_made,0)>0 OR coalesce(st.free_throw_attempted,0)>0 OR coalesce(st.offensive_rebounds,0)>0 OR coalesce(st.defensive_rebounds,0)>0 OR coalesce(st.blocks,0)>0 OR coalesce(st.minutes_played,0)>0)))) s ON s.player_id=p.id');
  END IF;
  IF revised=original THEN RAISE EXCEPTION 'Expected function pattern not found: %',f.proname; END IF;
  EXECUTE revised;
 END LOOP;
END $$;
DO $$
DECLARE snap jsonb;
BEGIN
 SELECT payload INTO STRICT snap FROM coachpro_audit_private.repair_snapshots WHERE operation='before_participation_status_20261230';
 IF (SELECT jsonb_agg(to_jsonb(a) ORDER BY a.id) FROM public.attendance a) IS DISTINCT FROM snap->'attendance' OR (SELECT jsonb_agg(to_jsonb(a)-'participation_status' ORDER BY a.id) FROM public.match_player_stats a) IS DISTINCT FROM snap->'match_player_stats' OR EXISTS(SELECT 1 FROM public.match_player_stats WHERE participation_status IS NOT NULL) THEN RAISE EXCEPTION 'Historical data changed unexpectedly'; END IF;
END $$;
