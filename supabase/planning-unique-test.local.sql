BEGIN;
SELECT set_config('request.jwt.claim.sub',(SELECT tm.user_id::text FROM public.team_members tm JOIN public.teams t ON t.id=tm.team_id JOIN public.clubs c ON c.id=t.club_id WHERE c.slug='test' AND tm.member_role='coach' LIMIT 1),true);
SET LOCAL ROLE authenticated;
DO $$
DECLARE c uuid;t uuid;p uuid;result jsonb;blocked boolean:=false;
BEGIN
 SELECT cl.id,tt.id INTO STRICT c,t FROM public.clubs cl JOIN public.teams tt ON tt.club_id=cl.id WHERE cl.slug='test';
 INSERT INTO public.sessions(club_id,team_id,session_date,session_time,session_type,created_by) VALUES(c,t,'2031-01-01',NULL,'AUDIT TEMPORAIRE PLANNING',auth.uid());
 BEGIN INSERT INTO public.sessions(club_id,team_id,session_date,session_time,session_type,created_by) VALUES(c,t,'2031-01-01',NULL,'AUDIT TEMPORAIRE PLANNING',auth.uid());EXCEPTION WHEN unique_violation THEN blocked:=true;END;
 IF NOT blocked THEN RAISE EXCEPTION 'Duplicate no-time session accepted';END IF;
 INSERT INTO public.sessions(club_id,team_id,session_date,session_time,session_type,created_by) VALUES(c,t,'2031-01-01','09:00','AUDIT TEMPORAIRE PLANNING',auth.uid()),(c,t,'2031-01-01','17:00','AUDIT TEMPORAIRE PLANNING',auth.uid());
 blocked:=false;BEGIN INSERT INTO public.sessions(club_id,team_id,session_date,session_time,session_type,created_by) VALUES(c,t,'2031-01-01','17:00','AUDIT TEMPORAIRE PLANNING',auth.uid());EXCEPTION WHEN unique_violation THEN blocked:=true;END;
 IF NOT blocked THEN RAISE EXCEPTION 'Duplicate time accepted';END IF;
 result:=public.coachpro_create_team_player(c,t,'audit-availability-'||gen_random_uuid()::text,96,'AUDIT TEMPORAIRE DISPONIBILITE','Pivot',NULL,'AUDIT-'||substr(gen_random_uuid()::text,1,8),true);
 p:=(result->>'id')::uuid;
 UPDATE public.players SET is_available=false WHERE id=p AND club_id=c;
 IF (SELECT is_available FROM public.players WHERE id=p) IS DISTINCT FROM false THEN RAISE EXCEPTION 'Availability not persisted';END IF;
 UPDATE public.players SET is_available=true WHERE id=p AND club_id=c AND is_available=false;
 IF (SELECT is_available FROM public.players WHERE id=p) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Availability not restored';END IF;
END $$;
ROLLBACK;
