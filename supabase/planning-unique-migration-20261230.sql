-- Only an additive unique index; the existing 72 sessions have no duplicate exact tuple.
CREATE UNIQUE INDEX sessions_club_team_date_time_type_unique ON public.sessions(club_id,team_id,session_date,session_time,session_type) NULLS NOT DISTINCT;
