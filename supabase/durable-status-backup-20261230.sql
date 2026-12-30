-- Executed during finalisation 2026-12-30; do not rerun production migrations. Test script rolls back.
BEGIN;
SET LOCAL lock_timeout='5s';
LOCK TABLE public.attendance,public.match_player_stats IN SHARE MODE;
WITH snapshot AS (
 SELECT jsonb_build_object(
 'attendance',(SELECT coalesce(jsonb_agg(to_jsonb(a) ORDER BY a.id),'[]') FROM public.attendance a),
 'match_player_stats',(SELECT coalesce(jsonb_agg(to_jsonb(a) ORDER BY a.id),'[]') FROM public.match_player_stats a),
 'constraints',(SELECT jsonb_agg(jsonb_build_object('table',c.conrelid::regclass::text,'name',c.conname,'definition',pg_get_constraintdef(c.oid)) ORDER BY c.conname) FROM pg_constraint c WHERE c.conrelid IN ('public.attendance'::regclass,'public.match_player_stats'::regclass)),
 'functions',(SELECT jsonb_agg(jsonb_build_object('name',p.proname,'definition',pg_get_functiondef(p.oid),'acl',p.proacl::text) ORDER BY p.proname) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname IN ('apply_approved_absence_justification','keep_approved_absence_status','save_team_attendance_sheet','get_my_team_top_scorers'))
 ) AS payload
)
INSERT INTO coachpro_audit_private.repair_snapshots(operation,payload,sha256)
SELECT 'before_participation_status_20261230',payload,encode(sha256(convert_to(payload::text,'UTF8')),'hex') FROM snapshot;
COMMIT;
