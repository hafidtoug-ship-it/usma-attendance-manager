BEGIN;
SELECT set_config('coachpro.test_coach',(SELECT tm.user_id::text FROM public.team_members tm JOIN public.teams t ON t.id=tm.team_id JOIN public.clubs c ON c.id=t.club_id WHERE c.slug='test' AND tm.member_role='coach' LIMIT 1),true);
SELECT set_config('coachpro.test_player_user',gen_random_uuid()::text,true);
INSERT INTO auth.users(id,aud,role,email,created_at,updated_at) VALUES(current_setting('coachpro.test_player_user')::uuid,'authenticated','authenticated','audit-'||current_setting('coachpro.test_player_user')||'@example.invalid',now(),now());
SELECT set_config('request.jwt.claim.sub',current_setting('coachpro.test_coach'),true);
SET LOCAL ROLE authenticated;
DO $$
DECLARE c uuid;t uuid;p uuid;result jsonb;
BEGIN
 SELECT cl.id,tt.id INTO STRICT c,t FROM public.clubs cl JOIN public.teams tt ON tt.club_id=cl.id WHERE cl.slug='test';
 result:=public.coachpro_create_team_player(c,t,'audit-notification-'||gen_random_uuid()::text,95,'AUDIT TEMPORAIRE NOTIFICATION','Pivot',NULL,'AUDIT-'||substr(gen_random_uuid()::text,1,8),true);
 p:=(result->>'id')::uuid;
 PERFORM set_config('coachpro.test_club',c::text,true);PERFORM set_config('coachpro.test_team',t::text,true);PERFORM set_config('coachpro.test_player',p::text,true);
 INSERT INTO public.sessions(club_id,team_id,session_date,session_time,session_type,created_by) VALUES(c,t,(now() at time zone 'UTC')::date+1,'11:00','AUDIT TEMPORAIRE SEANCE',auth.uid()),(c,t,(now() at time zone 'UTC')::date+1,'12:00','AUDIT TEMPORAIRE Réunion staff',auth.uid());
END $$;
RESET ROLE;
UPDATE public.players SET auth_user_id=current_setting('coachpro.test_player_user')::uuid WHERE id=current_setting('coachpro.test_player')::uuid;
INSERT INTO public.coachpro_workspace(club_id,team_id,owner_id,workspace_key,workspace_data,updated_at) VALUES(current_setting('coachpro.test_club')::uuid,current_setting('coachpro.test_team')::uuid,current_setting('coachpro.test_player_user')::uuid,'calendrier',jsonb_build_object('calendrier',jsonb_build_array(jsonb_build_object('id','audit-zero','date',((now() at time zone 'UTC')::date+1)::text,'adv','AUDIT ZERO','lieu','Test','nous',0,'eux',0),jsonb_build_object('id','audit-played','date',((now() at time zone 'UTC')::date+1)::text,'adv','AUDIT PLAYED','nous',50,'eux',40))),now()+interval '1 second');
SELECT set_config('request.jwt.claim.sub',current_setting('coachpro.test_player_user'),true);
SET LOCAL ROLE authenticated;
DO $$
DECLARE c uuid:=current_setting('coachpro.test_club')::uuid;t uuid:=current_setting('coachpro.test_team')::uuid;d date:=(now() at time zone 'UTC')::date;result jsonb;
BEGIN
 IF EXISTS(SELECT 1 FROM public.sessions WHERE team_id=t AND session_type='AUDIT TEMPORAIRE Réunion staff') THEN RAISE EXCEPTION 'Staff row visible to player';END IF;
 IF NOT EXISTS(SELECT 1 FROM public.sessions WHERE team_id=t AND session_type='AUDIT TEMPORAIRE SEANCE') THEN RAISE EXCEPTION 'Player session invisible';END IF;
 result:=public.coachpro_offline_schedule(c,t,d);
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(result->'matches') x WHERE x->>'opponent'='AUDIT ZERO') THEN RAISE EXCEPTION 'Zero placeholder omitted from offline';END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(result->'matches') x WHERE x->>'opponent'='AUDIT PLAYED') THEN RAISE EXCEPTION 'Played match exported as future';END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(result->'sessions') x WHERE x->>'title'='AUDIT TEMPORAIRE Réunion staff' OR x ? 'schedule_note') THEN RAISE EXCEPTION 'Staff note exported';END IF;
 IF NOT EXISTS(SELECT 1 FROM public.coachpro_notifications(c,t,d) WHERE notice_key LIKE 'game:audit-zero:%') THEN RAISE EXCEPTION 'Zero placeholder omitted from notification';END IF;
 IF EXISTS(SELECT 1 FROM public.coachpro_notifications(c,t,d) WHERE title LIKE '%AUDIT TEMPORAIRE Réunion staff%' OR notice_key LIKE 'game:audit-played:%') THEN RAISE EXCEPTION 'Staff/played reminder exposed';END IF;
END $$;
ROLLBACK;
