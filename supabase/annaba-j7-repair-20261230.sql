-- Executed once after explicit coach approval and a successful rolled-back rehearsal. Do not rerun.
BEGIN;
SET LOCAL lock_timeout='5s';
LOCK TABLE public.matches, public.match_player_stats IN SHARE ROW EXCLUSIVE MODE;
DO $$
DECLARE snap jsonb; hash text; src uuid; dst uuid; club uuid; team uuid; before_count bigint; after_count bigint; affected integer;
BEGIN
 SELECT payload,sha256 INTO STRICT snap,hash FROM coachpro_audit_private.repair_snapshots WHERE operation='usma_annaba_j7_20261230';
 IF hash IS DISTINCT FROM encode(sha256(convert_to(snap::text,'UTF8')),'hex') THEN RAISE EXCEPTION 'Backup checksum mismatch'; END IF;
 src:=(snap->'source_match'->>'id')::uuid; dst:=(snap->'target_match'->>'id')::uuid; club:=(snap->'target_match'->>'club_id')::uuid; team:=(snap->'target_match'->>'team_id')::uuid;
 IF (SELECT to_jsonb(m) FROM public.matches m WHERE id=src) IS DISTINCT FROM snap->'source_match' OR (SELECT to_jsonb(m) FROM public.matches m WHERE id=dst) IS DISTINCT FROM snap->'target_match' THEN RAISE EXCEPTION 'Match changed after backup'; END IF;
 IF jsonb_array_length(snap->'stats')<>17 OR (SELECT jsonb_agg(to_jsonb(s) ORDER BY s.id) FROM public.match_player_stats s WHERE s.match_id=src) IS DISTINCT FROM snap->'stats' OR EXISTS(SELECT 1 FROM public.match_player_stats WHERE match_id=dst) THEN RAISE EXCEPTION 'Stats changed after backup'; END IF;
 IF EXISTS(SELECT 1 FROM public.match_player_stats s LEFT JOIN public.players p ON p.id=s.player_id WHERE s.match_id=src AND (s.club_id IS DISTINCT FROM club OR p.club_id IS DISTINCT FROM club OR NOT EXISTS(SELECT 1 FROM public.team_members tm WHERE tm.team_id=team AND tm.player_id=s.player_id AND tm.member_role='player'))) THEN RAISE EXCEPTION 'Membership changed'; END IF;
 SELECT count(*) INTO before_count FROM public.match_player_stats;
 UPDATE public.match_player_stats SET match_id=dst WHERE match_id=src AND club_id=club AND id IN (SELECT (x->>'id')::uuid FROM jsonb_array_elements(snap->'stats') x);
 GET DIAGNOSTICS affected=ROW_COUNT;
 IF affected<>17 THEN RAISE EXCEPTION 'Unexpected number of stats updated'; END IF;
 UPDATE public.matches SET is_archived=false WHERE id=dst AND club_id=club AND is_archived=true;
 GET DIAGNOSTICS affected=ROW_COUNT;
 IF affected<>1 THEN RAISE EXCEPTION 'Unexpected target match count'; END IF;
 SELECT count(*) INTO after_count FROM public.match_player_stats;
 IF before_count<>after_count OR EXISTS(SELECT 1 FROM public.match_player_stats WHERE match_id=src) OR (SELECT count(*) FROM public.match_player_stats WHERE match_id=dst)<>17 OR (SELECT sum(points) FROM public.match_player_stats WHERE match_id=dst)<>72 THEN RAISE EXCEPTION 'Post-repair validation failed'; END IF;
 IF (SELECT jsonb_agg(to_jsonb(s)-'match_id' ORDER BY s.id) FROM public.match_player_stats s WHERE s.match_id=dst) IS DISTINCT FROM (SELECT jsonb_agg(x-'match_id' ORDER BY x->>'id') FROM jsonb_array_elements(snap->'stats') x) THEN RAISE EXCEPTION 'Stats attributes changed unexpectedly'; END IF;
 IF (SELECT to_jsonb(m) FROM public.matches m WHERE id=src) IS DISTINCT FROM snap->'source_match' OR (SELECT to_jsonb(m)-'is_archived' FROM public.matches m WHERE id=dst) IS DISTINCT FROM ((snap->'target_match')-'is_archived') THEN RAISE EXCEPTION 'Unexpected match attributes changed'; END IF;
END $$;
COMMIT;
