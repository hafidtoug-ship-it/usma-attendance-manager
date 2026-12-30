BEGIN;
WITH s AS (SELECT jsonb_build_object('functions',(SELECT jsonb_agg(jsonb_build_object('name',p.proname,'definition',pg_get_functiondef(p.oid),'acl',p.proacl::text) ORDER BY p.proname) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname IN ('coachpro_notifications','coachpro_offline_schedule')),'policies',(SELECT jsonb_agg(to_jsonb(p) ORDER BY policyname) FROM pg_policies p WHERE schemaname='public' AND tablename='sessions')) payload)
INSERT INTO coachpro_audit_private.repair_snapshots(operation,payload,sha256) SELECT 'before_notifications_schedule_20261230',payload,encode(sha256(convert_to(payload::text,'UTF8')),'hex') FROM s;
COMMIT;
