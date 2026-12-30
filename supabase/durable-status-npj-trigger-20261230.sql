-- Executed during finalisation 2026-12-30; do not rerun production migrations. Test script rolls back.
CREATE FUNCTION public.coachpro_keep_recorded_stats_on_npj() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF NEW.participation_status='not_played' AND (OLD.points<>0 OR OLD.fouls<>0 OR OLD.rebounds<>0 OR OLD.assists<>0 OR OLD.steals<>0 OR OLD.turnovers<>0 OR coalesce(OLD.two_point_made,0)<>0 OR coalesce(OLD.two_point_attempted,0)<>0 OR coalesce(OLD.three_point_made,0)<>0 OR coalesce(OLD.three_point_attempted,0)<>0 OR coalesce(OLD.free_throw_made,0)<>0 OR coalesce(OLD.free_throw_attempted,0)<>0 OR coalesce(OLD.offensive_rebounds,0)<>0 OR coalesce(OLD.defensive_rebounds,0)<>0 OR coalesce(OLD.blocks,0)<>0 OR coalesce(OLD.minutes_played,0)<>0) THEN
  RAISE EXCEPTION 'NPJ refusé : des statistiques sont déjà enregistrées. Les données sont conservées.' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.coachpro_keep_recorded_stats_on_npj() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER coachpro_keep_recorded_stats_on_npj BEFORE UPDATE ON public.match_player_stats FOR EACH ROW EXECUTE FUNCTION public.coachpro_keep_recorded_stats_on_npj();
