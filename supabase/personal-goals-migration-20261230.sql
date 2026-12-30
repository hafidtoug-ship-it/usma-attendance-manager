-- Add narrow player permissions; do not modify existing records.
CREATE POLICY player_goal_updates_insert_own_progress ON public.player_development_goal_updates
FOR INSERT TO authenticated WITH CHECK (
 event_type='updated' AND recorded_by=(SELECT auth.uid()) AND status='active'
 AND coalesce(coach_note,'')='' AND char_length(coalesce(player_note,''))<=1000
 AND current_value::text NOT IN ('NaN','Infinity','-Infinity')
 AND EXISTS (
  SELECT 1 FROM public.player_development_goals g
  JOIN public.players p ON p.id=g.player_id
  JOIN public.team_members tm ON tm.player_id=p.id AND tm.team_id=g.team_id AND tm.member_role='player'
  WHERE g.id=goal_id AND g.club_id=player_development_goal_updates.club_id
   AND g.team_id=player_development_goal_updates.team_id AND g.player_id=player_development_goal_updates.player_id
   AND g.status='active' AND g.proposal_status='approved'
   AND p.auth_user_id=(SELECT auth.uid()) AND p.is_active AND p.club_id=g.club_id
 )
);
-- The player cannot PATCH arbitrary goal columns. A narrow RPC supports only a requested revision.
CREATE FUNCTION public.coachpro_resubmit_goal(p_goal uuid,p_club uuid,p_team uuid,p_title text,p_category text,p_baseline numeric,p_target numeric,p_unit text,p_due date)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE g public.player_development_goals%ROWTYPE;
BEGIN
 IF auth.uid() IS NULL OR p_baseline IS NULL OR p_target IS NULL OR p_baseline=p_target OR p_baseline::text IN ('NaN','Infinity','-Infinity') OR p_target::text IN ('NaN','Infinity','-Infinity') OR char_length(coalesce(p_unit,''))>20 OR (p_due IS NOT NULL AND p_due<CURRENT_DATE) THEN RAISE EXCEPTION 'Valeurs non valides' USING ERRCODE='22023'; END IF;
 SELECT v.* INTO g FROM public.player_development_goals v
 JOIN public.players p ON p.id=v.player_id
 JOIN public.team_members tm ON tm.player_id=p.id AND tm.team_id=v.team_id AND tm.member_role='player'
 WHERE v.id=p_goal AND v.club_id=p_club AND v.team_id=p_team AND v.origin='player' AND v.proposal_status='revision_requested'
 AND v.status='active' AND p.auth_user_id=auth.uid() AND p.is_active AND p.club_id=v.club_id
 FOR UPDATE OF v;
 IF NOT FOUND THEN RAISE EXCEPTION 'Proposition non autorisée ou déjà traitée' USING ERRCODE='42501'; END IF;
 UPDATE public.player_development_goals
 SET title=trim(p_title),category=p_category,baseline_value=p_baseline,current_value=p_baseline,target_value=p_target,
 direction=CASE WHEN p_target>p_baseline THEN 'increase' ELSE 'decrease' END,unit=coalesce(p_unit,''),due_date=p_due,
 proposal_status='pending',updated_by=auth.uid(),updated_at=now()
 WHERE id=g.id;
 RETURN jsonb_build_object('id',g.id,'proposal_status','pending');
END $$;
REVOKE ALL ON FUNCTION public.coachpro_resubmit_goal(uuid,uuid,uuid,text,text,numeric,numeric,text,date) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.coachpro_resubmit_goal(uuid,uuid,uuid,text,text,numeric,numeric,text,date) TO authenticated;
