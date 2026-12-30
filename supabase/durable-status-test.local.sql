-- Executed during finalisation 2026-12-30; do not rerun production migrations. Test script rolls back.
BEGIN;
SELECT set_config('request.jwt.claim.sub',(SELECT tm.user_id::text FROM public.team_members tm JOIN public.teams t ON t.id=tm.team_id JOIN public.clubs c ON c.id=t.club_id WHERE c.slug='test' AND tm.member_role='coach' LIMIT 1),true);
SET LOCAL ROLE authenticated;
DO $$
DECLARE c uuid; t uuid; p uuid; sess uuid; m uuid; result jsonb; blocked boolean; expected text;
BEGIN
 SELECT cl.id,tt.id INTO STRICT c,t FROM public.clubs cl JOIN public.teams tt ON tt.club_id=cl.id WHERE cl.slug='test';
 result:=public.coachpro_create_team_player(c,t,'audit-participation-20261230-'||gen_random_uuid()::text,98,'AUDIT TEMPORAIRE - ROLLBACK','Pivot',NULL,'AUDIT-'||substr(gen_random_uuid()::text,1,8),true);
 p:=(result->>'id')::uuid;
 IF p IS NULL THEN RAISE EXCEPTION 'Fiche test non créée'; END IF;
 INSERT INTO public.sessions(session_date,session_type,club_id,team_id,created_by,session_time) VALUES('2030-01-01','AUDIT TEMPORAIRE 1',c,t,auth.uid(),'09:00') RETURNING id INTO sess;
 INSERT INTO public.attendance(session_id,player_id,club_id,status,minutes_late) VALUES(sess,p,c,'absent_under_review',0);
 IF (SELECT status FROM public.attendance WHERE session_id=sess AND player_id=p) IS DISTINCT FROM 'absent_under_review' THEN RAISE EXCEPTION 'Review status not persisted'; END IF;
 UPDATE public.attendance SET status='absent_justified' WHERE session_id=sess AND player_id=p;
 IF (SELECT status FROM public.attendance WHERE session_id=sess AND player_id=p) IS DISTINCT FROM 'absent_justified' THEN RAISE EXCEPTION 'Justification not persisted'; END IF;
 INSERT INTO public.sessions(session_date,session_type,club_id,team_id,created_by,session_time) VALUES('2030-01-01','AUDIT TEMPORAIRE 2',c,t,auth.uid(),'17:00');
 blocked:=false;BEGIN PERFORM public.save_team_attendance_sheet(t,'2030-01-01','AUDIT AMBIGU',jsonb_build_array(jsonb_build_object('player_id',p,'status','present')));EXCEPTION WHEN OTHERS THEN IF position('Une autre séance' IN SQLERRM)>0 THEN blocked:=true;ELSE RAISE;END IF;END;
 IF NOT blocked THEN RAISE EXCEPTION 'Legacy ambiguous session not blocked'; END IF;
 INSERT INTO public.matches(match_name,match_date,club_id,team_id,created_by) VALUES('AUDIT TEMPORAIRE - ROLLBACK','2030-01-02',c,t,auth.uid()) RETURNING id INTO m;
 INSERT INTO public.match_player_stats(match_id,player_id,club_id,updated_by,participation_status) VALUES(m,p,c,auth.uid(),'not_played');
 IF (SELECT participation_status FROM public.match_player_stats WHERE match_id=m AND player_id=p) IS DISTINCT FROM 'not_played' THEN RAISE EXCEPTION 'NPJ not persisted'; END IF;
 UPDATE public.match_player_stats SET participation_status=NULL WHERE match_id=m AND player_id=p;
 IF (SELECT participation_status FROM public.match_player_stats WHERE match_id=m AND player_id=p) IS DISTINCT FROM 'not_played' THEN RAISE EXCEPTION 'Legacy write erased status'; END IF;
 UPDATE public.match_player_stats SET participation_status='played',points=6 WHERE match_id=m AND player_id=p;
 blocked:=false;BEGIN UPDATE public.match_player_stats SET participation_status='not_played',points=0 WHERE match_id=m AND player_id=p;EXCEPTION WHEN check_violation THEN blocked:=true;END;
 IF NOT blocked OR (SELECT points FROM public.match_player_stats WHERE match_id=m AND player_id=p)<>6 THEN RAISE EXCEPTION 'NPJ destroyed existing points'; END IF;
 IF (SELECT participation_status FROM public.match_player_stats WHERE match_id=m AND player_id=p) IS DISTINCT FROM 'played' THEN RAISE EXCEPTION 'Played status not persisted'; END IF;
END $$;
ROLLBACK;
