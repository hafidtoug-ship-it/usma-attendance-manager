BEGIN;
SET LOCAL lock_timeout='5s';
LOCK TABLE public.player_development_goals,public.player_development_goal_updates,public.player_goal_responses,public.absence_justifications IN SHARE MODE;
WITH s AS (SELECT jsonb_build_object(
 'goals',(SELECT coalesce(jsonb_agg(to_jsonb(g) ORDER BY id),'[]') FROM public.player_development_goals g),
 'updates',(SELECT coalesce(jsonb_agg(to_jsonb(g) ORDER BY id),'[]') FROM public.player_development_goal_updates g),
 'responses',(SELECT coalesce(jsonb_agg(to_jsonb(g) ORDER BY id),'[]') FROM public.player_goal_responses g),
 'justifications',(SELECT coalesce(jsonb_agg(to_jsonb(g) ORDER BY id),'[]') FROM public.absence_justifications g),
 'policies',(SELECT jsonb_agg(to_jsonb(p) ORDER BY tablename,policyname) FROM pg_policies p WHERE schemaname='public' AND tablename IN ('player_development_goals','player_development_goal_updates','absence_justifications','player_goal_responses'))
) payload)
INSERT INTO coachpro_audit_private.repair_snapshots(operation,payload,sha256)
SELECT 'before_personal_goals_20261230',payload,encode(sha256(convert_to(payload::text,'UTF8')),'hex') FROM s;
COMMIT;
