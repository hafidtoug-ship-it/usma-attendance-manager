-- Executed once 2026-12-30. Do not rerun; existing snapshot is immutable.
SET LOCAL lock_timeout='5s';
CREATE SCHEMA IF NOT EXISTS coachpro_audit_private;
REVOKE ALL ON SCHEMA coachpro_audit_private FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS coachpro_audit_private.repair_snapshots (
  operation text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  payload jsonb NOT NULL,
  sha256 text NOT NULL CHECK(length(sha256)=64)
);
ALTER TABLE coachpro_audit_private.repair_snapshots ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE coachpro_audit_private.repair_snapshots FROM PUBLIC, anon, authenticated;
LOCK TABLE public.matches, public.match_player_stats IN SHARE ROW EXCLUSIVE MODE;
DO $$
DECLARE src public.matches%ROWTYPE; dst public.matches%ROWTYPE; snap jsonb;
BEGIN
 SELECT m.* INTO STRICT src FROM public.matches m JOIN public.clubs c ON c.id=m.club_id WHERE c.slug='test' AND m.match_date='2026-11-06' AND m.match_name='EIA ANNABA 7ÈME JOURNÉE';
 SELECT m.* INTO STRICT dst FROM public.matches m JOIN public.clubs c ON c.id=m.club_id WHERE c.slug='usma' AND m.match_date='2026-11-06' AND m.match_name='EIA ANNABA 7ÈME JOURNÉE';
 IF src.is_archived IS DISTINCT FROM false OR dst.is_archived IS DISTINCT FROM true OR src.round_number<>7 OR dst.round_number<>7 OR src.quarter_scores::jsonb IS DISTINCT FROM dst.quarter_scores::jsonb OR (CASE WHEN jsonb_typeof(dst.quarter_scores)='string' THEN (dst.quarter_scores#>>'{}')::jsonb ELSE dst.quarter_scores END) IS DISTINCT FROM '[{"usma":72,"opponent":32,"quarter":1}]'::jsonb THEN RAISE EXCEPTION 'Match snapshot condition failed'; END IF;
 IF (SELECT count(*) FROM public.match_player_stats WHERE match_id=src.id)<>17 OR (SELECT count(DISTINCT player_id) FROM public.match_player_stats WHERE match_id=src.id)<>17 OR (SELECT sum(points) FROM public.match_player_stats WHERE match_id=src.id)<>72 OR EXISTS(SELECT 1 FROM public.match_player_stats WHERE match_id=dst.id) THEN RAISE EXCEPTION 'Stats snapshot condition failed'; END IF;
 IF EXISTS(SELECT 1 FROM public.match_player_stats s LEFT JOIN public.players p ON p.id=s.player_id WHERE s.match_id=src.id AND (s.club_id IS DISTINCT FROM dst.club_id OR p.club_id IS DISTINCT FROM dst.club_id OR NOT EXISTS(SELECT 1 FROM public.team_members tm WHERE tm.team_id=dst.team_id AND tm.player_id=s.player_id AND tm.member_role='player'))) THEN RAISE EXCEPTION 'Player affiliation condition failed'; END IF;
 SELECT jsonb_build_object('source_match',to_jsonb(src),'target_match',to_jsonb(dst),'stats',jsonb_agg(to_jsonb(s) ORDER BY s.id)) INTO snap FROM public.match_player_stats s WHERE s.match_id=src.id;
 INSERT INTO coachpro_audit_private.repair_snapshots(operation,payload,sha256) VALUES('usma_annaba_j7_20261230',snap,encode(sha256(convert_to(snap::text,'UTF8')),'hex'));
END $$;
