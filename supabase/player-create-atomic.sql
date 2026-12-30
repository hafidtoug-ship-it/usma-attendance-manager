-- Creation et rattachement en une transaction sous les RLS existantes.
-- Aucun droit nouveau sur les tables ni élargissement des politiques.
create or replace function public.coachpro_create_team_player(
  p_club uuid, p_team uuid, p_client_key text, p_number integer, p_name text,
  p_position text, p_email text, p_license text, p_active boolean
) returns jsonb
language plpgsql volatile security invoker set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
  v_name text := btrim(coalesce(p_name,''));
  v_position text := nullif(btrim(coalesce(p_position,'')),'');
  v_email text := nullif(lower(btrim(coalesce(p_email,''))),'');
  v_license text := nullif(btrim(coalesce(p_license,'')),'');
  v_existing public.players%rowtype;
  v_constraint text;
begin
  if v_uid is null or p_club is null or p_team is null
     or not coalesce(public.can_manage_club_records(p_club,p_team),false)
     or not coalesce(public.can_add_player_to_club(p_club),false) then
    raise exception using errcode='42501',message='Droits insuffisants pour ajouter un joueur dans cette équipe.';
  end if;
  if p_client_key is null or p_client_key !~ '^[a-zA-Z0-9_-]{6,128}$' then
    raise exception using errcode='22023',message='Identifiant de saisie invalide.';
  end if;
  if p_number is null or p_number not between 0 and 99 or v_name='' or length(v_name)>200
     or length(v_position)>80 or length(v_email)>254 or length(v_license)>128
     or v_name ~ '[[:cntrl:]]' or v_license ~ '[[:cntrl:]]'
     or (v_email is not null and v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$') then
    raise exception using errcode='22023',message='Vérifie le nom, le numéro de maillot, la licence et l’adresse email.';
  end if;
  -- Identifiant stable par compte et équipe : même saisie, même fiche même après une coupure.
  v_id := md5('coachpro-player-v1:'||v_uid::text||':'||p_club::text||':'||p_team::text||':'||p_client_key)::uuid;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_id::text,0));
  select p.* into v_existing from public.players p where p.id=v_id and p.club_id=p_club;
  if found then
    if not exists(select 1 from public.team_members tm where tm.team_id=p_team and tm.player_id=v_id and tm.member_role='player') then
      raise exception using errcode='42501',message='La fiche existante n’est plus liée à cette équipe.';
    end if;
    if v_existing.full_name is distinct from v_name or v_existing.player_number is distinct from p_number then
      raise exception using errcode='23505',message='Cette saisie a déjà créé une fiche différente. Vérifie l’effectif avant de réessayer.';
    end if;
    return jsonb_build_object('id',v_id,'license_number',v_existing.license_number,'created',false);
  end if;
  -- Pas de RETURNING : la politique de lecture exige une fiche visible et reliée à l’équipe.
  insert into public.players(id,club_id,player_number,full_name,position,email,license_number,is_active)
  values(v_id,p_club,p_number,v_name,v_position,v_email,v_license,coalesce(p_active,true));
  insert into public.team_members(team_id,player_id,member_role) values(p_team,v_id,'player');
  -- La lecture intervient dans une nouvelle instruction, après le rattachement.
  select p.* into v_existing from public.players p where p.id=v_id and p.club_id=p_club;
  if not found or not exists(select 1 from public.team_members tm where tm.team_id=p_team and tm.player_id=v_id and tm.member_role='player') then
    raise exception using errcode='42501',message='Création non confirmée par le club.';
  end if;
  return jsonb_build_object('id',v_id,'license_number',v_existing.license_number,'created',true);
exception when unique_violation then
  get stacked diagnostics v_constraint=constraint_name;
  if v_constraint='players_club_player_number_key' then
    raise exception using errcode='23505',message='Ce numéro de maillot est déjà utilisé dans le club (y compris dans les fiches archivées).';
  elsif v_constraint='players_club_license_number_unique' then
    raise exception using errcode='23505',message='Ce numéro de licence est déjà enregistré dans le club.';
  elsif v_constraint='players_email_key' then
    raise exception using errcode='23505',message='Cette adresse email est déjà associée à une fiche joueur.';
  else
    raise exception using errcode='23505',message='Cette fiche existe déjà ou une donnée est en double. Vérifie avant de réessayer.';
  end if;
end;
$$;
revoke all on function public.coachpro_create_team_player(uuid,uuid,text,integer,text,text,text,text,boolean) from public,anon;
grant execute on function public.coachpro_create_team_player(uuid,uuid,text,integer,text,text,text,text,boolean) to authenticated;
