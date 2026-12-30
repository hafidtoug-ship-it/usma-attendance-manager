BEGIN;
SELECT set_config('coachpro.test_coach',(SELECT tm.user_id::text FROM public.team_members tm JOIN public.teams t ON t.id=tm.team_id JOIN public.clubs c ON c.id=t.club_id WHERE c.slug='test' AND tm.member_role='coach' LIMIT 1),true);
SELECT set_config('coachpro.test_player_user',gen_random_uuid()::text,true);
INSERT INTO auth.users(id,aud,role,email,created_at,updated_at) VALUES(current_setting('coachpro.test_player_user')::uuid,'authenticated','authenticated','audit-'||current_setting('coachpro.test_player_user')||'@example.invalid',now(),now());
SELECT set_config('request.jwt.claim.sub',current_setting('coachpro.test_coach'),true);
SET LOCAL ROLE authenticated;
DO $$
DECLARE c uuid;t uuid;p uuid;g uuid;result jsonb;
BEGIN
 SELECT cl.id,tt.id INTO STRICT c,t FROM public.clubs cl JOIN public.teams tt ON tt.club_id=cl.id WHERE cl.slug='test';
 result:=public.coachpro_create_team_player(c,t,'audit-goal-'||gen_random_uuid()::text,97,'AUDIT TEMPORAIRE OBJECTIF','Pivot',NULL,'AUDIT-'||substr(gen_random_uuid()::text,1,8),true);
 p:=(result->>'id')::uuid;
 INSERT INTO public.player_development_goals(club_id,team_id,player_id,title,category,baseline_value,current_value,target_value,direction,origin,proposal_status,created_by,updated_by)
 VALUES(c,t,p,'AUDIT TEMPORAIRE COACH','technical',10,10,20,'increase','coach','approved',auth.uid(),auth.uid()) RETURNING id INTO g;
 PERFORM set_config('coachpro.test_club',c::text,true);PERFORM set_config('coachpro.test_team',t::text,true);PERFORM set_config('coachpro.test_player',p::text,true);PERFORM set_config('coachpro.test_goal',g::text,true);
END $$;
RESET ROLE;
UPDATE public.players SET auth_user_id=current_setting('coachpro.test_player_user')::uuid WHERE id=current_setting('coachpro.test_player')::uuid;
SELECT set_config('request.jwt.claim.sub',current_setting('coachpro.test_player_user'),true);
SET LOCAL ROLE authenticated;
DO $$
DECLARE c uuid:=current_setting('coachpro.test_club')::uuid;t uuid:=current_setting('coachpro.test_team')::uuid;p uuid:=current_setting('coachpro.test_player')::uuid;g uuid:=current_setting('coachpro.test_goal')::uuid;proposal uuid;blocked boolean;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.player_development_goals WHERE id=g) THEN RAISE EXCEPTION 'Own goal invisible'; END IF;
 INSERT INTO public.player_development_goal_updates(goal_id,club_id,team_id,player_id,previous_value,current_value,status,coach_note,player_note,event_type,recorded_by) VALUES(g,c,t,p,10,15,'active','','Progression fictive','updated',auth.uid());
 blocked:=false;BEGIN
 INSERT INTO public.player_development_goal_updates(goal_id,club_id,team_id,player_id,previous_value,current_value,status,coach_note,event_type,recorded_by) VALUES(g,c,t,p,15,20,'active','Spoof coach','updated',auth.uid());
 EXCEPTION WHEN insufficient_privilege THEN blocked:=true;END;IF NOT blocked THEN RAISE EXCEPTION 'Coach note allowed';END IF;
 blocked:=false;BEGIN
 PERFORM public.coachpro_resubmit_goal(g,c,t,'Intrusion','technical',10,20,'',NULL);
 EXCEPTION WHEN insufficient_privilege THEN blocked:=true;END;IF NOT blocked THEN RAISE EXCEPTION 'Coach goal editable';END IF;
 INSERT INTO public.player_development_goals(club_id,team_id,player_id,title,category,baseline_value,current_value,target_value,direction,origin,proposal_status,created_by,updated_by) VALUES(c,t,p,'AUDIT PROPOSITION','technical',5,5,10,'increase','player','pending',auth.uid(),auth.uid()) RETURNING id INTO proposal;
 PERFORM set_config('coachpro.test_proposal',proposal::text,true);
END $$;
RESET ROLE;
SELECT set_config('request.jwt.claim.sub',current_setting('coachpro.test_coach'),true);
SET LOCAL ROLE authenticated;
UPDATE public.player_development_goals SET proposal_status='revision_requested',coach_note='Préciser',updated_by=auth.uid() WHERE id=current_setting('coachpro.test_proposal')::uuid;
RESET ROLE;
SELECT set_config('request.jwt.claim.sub',current_setting('coachpro.test_player_user'),true);
SET LOCAL ROLE authenticated;
DO $$
DECLARE c uuid:=current_setting('coachpro.test_club')::uuid;t uuid:=current_setting('coachpro.test_team')::uuid;g uuid:=current_setting('coachpro.test_proposal')::uuid;res jsonb;blocked boolean;
BEGIN
 res:=public.coachpro_resubmit_goal(g,c,t,'AUDIT PROPOSITION CORRIGEE','technical',6,12,'%',NULL);
 IF res->>'proposal_status' <> 'pending' OR NOT EXISTS(SELECT 1 FROM public.player_development_goals WHERE id=g AND baseline_value=6 AND target_value=12 AND coach_note='Préciser' AND proposal_status='pending') THEN RAISE EXCEPTION 'Revision not applied';END IF;
 blocked:=false;BEGIN PERFORM public.coachpro_resubmit_goal(g,c,t,'AUDIT RETRY','technical',0,12,'%',NULL);EXCEPTION WHEN insufficient_privilege THEN blocked:=true;END;IF NOT blocked THEN RAISE EXCEPTION 'Unexpected second revision';END IF;
END $$;
ROLLBACK;
