BEGIN;
SET LOCAL lock_timeout='5s';
LOCK TABLE public.sessions IN SHARE MODE;
WITH s AS (SELECT jsonb_build_object('sessions',(SELECT coalesce(jsonb_agg(to_jsonb(g) ORDER BY id),'[]') FROM public.sessions g),'indexes',(SELECT jsonb_agg(to_jsonb(i) ORDER BY indexname) FROM pg_indexes i WHERE schemaname='public' AND tablename='sessions')) payload)
INSERT INTO coachpro_audit_private.repair_snapshots(operation,payload,sha256)
SELECT 'before_planning_unique_20261230',payload,encode(sha256(convert_to(payload::text,'UTF8')),'hex') FROM s;
COMMIT;
