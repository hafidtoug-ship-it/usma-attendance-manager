-- Restore the historical availability view without modifying any existing clinical record.
create or replace function coachpro_medical_private.run(p_action text,p_args jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); cl uuid; tm uuid; pid uuid; rid uuid; iid uuid; target uuid;
 action text:=p_action; a jsonb:=coalesce(p_args,'{}'); k boolean; coach boolean; self_id uuid;
 c coachpro_medical_private.cases%rowtype; legacy public.medical_records%rowtype; st text;
 new_status text; cert text; d date; exp date; nv date; cd date; ce date; txt text; v jsonb; doc coachpro_medical_private.documents%rowtype; raw bytea; mime text;
begin
 if u is null then raise exception 'Connexion obligatoire' using errcode='42501'; end if;
 if action='context' then
   select jsonb_build_object('club',s.club_id,'team',s.team_id,'club_name',clb.name,'team_name',t.name,'season',t.season)
   into v from coachpro_medical_private.staff s join public.teams t on t.id=s.team_id join public.clubs clb on clb.id=s.club_id
   where s.user_id=u and s.revoked_at is null and coachpro_medical_private.kin(u,s.club_id,s.team_id);
   return coalesce(v,'null'::jsonb);
 end if;
 cl:=(a->>'club')::uuid;tm:=(a->>'team')::uuid;
 if cl is null or tm is null or not exists(select 1 from public.teams t join public.clubs b on b.id=t.club_id where t.id=tm and b.id=cl and t.is_active and b.is_active) then raise exception 'Équipe non autorisée' using errcode='42501'; end if;
 k:=coachpro_medical_private.kin(u,cl,tm);
 -- The active club/team pairing is checked above. Team managers join coaches and admins in sports coordination.
 coach:=public.can_manage_team(tm);
 select p.id into self_id from public.players p where p.auth_user_id=u and coachpro_medical_private.roster(cl,tm,p.id) limit 1;
 if action='status' then
  if not (k or coach or self_id is not null) then raise exception 'Accès refusé' using errcode='42501'; end if;
  return coachpro_medical_private.sport_status(cl,tm,u,case when k or coach then null else self_id end);
 end if;
 if not (k or coach) then raise exception 'Accès médical refusé' using errcode='42501'; end if;
 if action='overview' then
   v:=jsonb_build_object('mode',case when k then 'kin' else 'coach' end,'players',coachpro_medical_private.sport_status(cl,tm,u),
    'staff',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',coalesce(p.full_name,''),'email',case when coach then p.email else null end,'assigned_at',s.assigned_at,'eligible',coachpro_medical_private.kin(s.user_id,cl,tm)) order by s.assigned_at) from coachpro_medical_private.staff s join public.profiles p on p.id=s.user_id where s.club_id=cl and s.team_id=tm and s.revoked_at is null) ,'[]'),
    'reports',coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc) from coachpro_medical_private.reports r where r.club_id=cl and r.team_id=tm and coachpro_medical_private.roster(cl,tm,r.player_id) and (k or r.reporter_id=u)),'[]'),
    -- Explicit sports-only projection. One row per original medical record; adoption never duplicates history.
    'history',coalesce((
      select jsonb_agg(jsonb_build_object(
        'id',m.id,'player_id',m.player_id,'onset',m.injury_date,'expected_return',m.expected_return,
        'actual_return',m.actual_return,'certificate_status',m.certificate_status,
        'origin',case when x.id is null then 'legacy' else 'professional' end,
        'status',case when m.actual_return is not null and (x.id is null or trim(x.clearance_reference)='') then 'closed_legacy'
                      when m.actual_return is not null then 'available'
                      else coalesce(x.status,'unavailable') end
      ) order by m.injury_date desc nulls last,m.created_at desc,m.id)
      from public.medical_records m
      left join coachpro_medical_private.cases x on x.legacy_id=m.id
      where m.club_id=cl and coachpro_medical_private.roster(cl,tm,m.player_id)
        and (x.id is null or (x.club_id=cl and x.team_id=tm))
    ),'[]'));
   if k then
    v:=v||jsonb_build_object('cases',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'player_id',x.player_id,'title',x.title,'onset',x.onset,'status',x.status,'closed_at',x.closed_at,'next_visit',x.next_visit,'certificate_expiry',x.certificate_expiry) order by x.updated_at desc) from coachpro_medical_private.cases x where x.club_id=cl and x.team_id=tm and coachpro_medical_private.roster(cl,tm,x.player_id)),'[]'),
     'legacy',coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'player_id',m.player_id,'injury',m.injury,'injury_date',m.injury_date,'expected_return',m.expected_return,'actual_return',m.actual_return,'certificate_status',m.certificate_status) order by m.injury_date desc) from public.medical_records m where m.club_id=cl and coachpro_medical_private.roster(cl,tm,m.player_id) and not exists(select 1 from coachpro_medical_private.cases x where x.legacy_id=m.id)),'[]'));
   end if;
   return v;
 end if;
 if action in ('assign','revoke_staff','report') then
   if not coach then raise exception 'Action réservée au staff de coordination autorisé' using errcode='42501'; end if;
   if action='assign' then
     -- An individual, verified, independent account is required; no automatic promotion of existing coaches/players.
     select p.id into target from public.profiles p join auth.users au on au.id=p.id where lower(au.email)=lower(trim(a->>'email')) and coachpro_medical_private.eligible(p.id);
     if target is null then raise exception 'Compte indépendant vérifié non disponible. Le kiné doit créer son propre compte.'; end if;
     if exists(select 1 from coachpro_medical_private.staff s where s.user_id=target and s.revoked_at is null and (s.club_id<>cl or s.team_id<>tm)) then raise exception 'Ce compte est déjà affecté à une autre équipe.'; end if;
     insert into coachpro_medical_private.staff(club_id,team_id,user_id,assigned_by) values(cl,tm,target,u)
      on conflict(club_id,team_id,user_id) do update set revoked_at=null,revoked_by=null,assigned_by=u,assigned_at=now()
      returning id into rid;
   elsif action='revoke_staff' then
     update coachpro_medical_private.staff set revoked_at=now(),revoked_by=u where id=(a->>'id')::uuid and club_id=cl and team_id=tm and revoked_at is null returning id into rid;
     if rid is null then raise exception 'Affectation introuvable'; end if;
   else
     pid:=(a->>'player_id')::uuid; if not coachpro_medical_private.roster(cl,tm,pid) then raise exception 'Joueuse hors équipe' using errcode='42501'; end if;
     txt:=trim(coalesce(a->>'reason','')); if length(txt) not between 1 and 1000 then raise exception 'Signalement sportif requis'; end if;
     insert into coachpro_medical_private.reports(club_id,team_id,player_id,reporter_id,reason) values(cl,tm,pid,u,txt) returning id into rid;
   end if;
   insert into coachpro_medical_private.audit(club_id,team_id,actor_id,action,target_id) values(cl,tm,u,action,rid);
   return jsonb_build_object('id',rid,'ok',true);
 end if;
 if not k then raise exception 'Action réservée au kinésithérapeute désigné' using errcode='42501'; end if;
 if action='review_report' then
   update coachpro_medical_private.reports set reviewed_at=now(),reviewed_by=u where id=(a->>'id')::uuid and club_id=cl and team_id=tm and coachpro_medical_private.roster(cl,tm,player_id) and reviewed_at is null returning id into rid;
   if rid is null then raise exception 'Signalement introuvable ou déjà traité'; end if;
 elsif action='create_case' then
   pid:=(a->>'player_id')::uuid;
   if not coachpro_medical_private.roster(cl,tm,pid) then raise exception 'Joueuse hors équipe' using errcode='42501'; end if;
   txt:=trim(coalesce(a->>'title',''));d:=(a->>'onset')::date;
   if length(txt) not between 1 and 200 or d is null or d>current_date then raise exception 'Intitulé et date de survenue valides requis'; end if;
   insert into public.medical_records(player_id,club_id,injury,injury_date,certificate_status,notes,updated_by)
   values(pid,cl,'Suivi médical professionnel',d,'non_fourni',null,u) returning id into iid;
   insert into coachpro_medical_private.cases(club_id,team_id,player_id,legacy_id,title,onset,created_by,updated_by)
   values(cl,tm,pid,iid,txt,d,u,u) returning id into rid;
 elsif action='adopt_legacy' then
   select * into legacy from public.medical_records m where m.id=(a->>'id')::uuid and m.club_id=cl and coachpro_medical_private.roster(cl,tm,m.player_id) for update;
   if not found or exists(select 1 from coachpro_medical_private.cases x where x.legacy_id=legacy.id) then raise exception 'Dossier historique inaccessible ou déjà repris'; end if;
   insert into coachpro_medical_private.cases(club_id,team_id,player_id,legacy_id,title,onset,assessment,expected_return,certificate_status,status,closed_at,created_by,updated_by)
   values(cl,tm,legacy.player_id,legacy.id,left(coalesce(nullif(legacy.injury,''),'Dossier historique'),200),coalesce(legacy.injury_date,current_date),coalesce(legacy.notes,''),case when legacy.expected_return>=coalesce(legacy.injury_date,current_date) then legacy.expected_return else null end,coalesce(legacy.certificate_status,'non_fourni'),case when legacy.actual_return is null then 'unavailable' else 'available' end,legacy.actual_return::timestamptz,u,u) returning id into rid;
 elsif action in ('detail','update_case','add_event','add_document','get_document') then
   select * into c from coachpro_medical_private.cases x where x.id=(a->>'id')::uuid and x.club_id=cl and x.team_id=tm and coachpro_medical_private.roster(cl,tm,x.player_id) for update;
   if not found then raise exception 'Dossier introuvable ou hors équipe' using errcode='42501'; end if;
   rid:=c.id;
   if action='detail' then
     insert into coachpro_medical_private.audit(club_id,team_id,actor_id,action,target_id) values(cl,tm,u,'read_case',rid);
     return jsonb_build_object('case',to_jsonb(c),'events',coalesce((select jsonb_agg(to_jsonb(e)||jsonb_build_object('author_name',coalesce(p.full_name,'Personnel médical')) order by e.event_date desc,e.created_at desc) from coachpro_medical_private.events e left join public.profiles p on p.id=e.author_id where e.case_id=c.id),'[]'),'documents',coalesce((select jsonb_agg(jsonb_build_object('id',f.id,'kind',f.kind,'file_name',f.file_name,'mime',f.mime,'bytes',octet_length(f.file_data),'created_at',f.created_at) order by f.created_at desc) from coachpro_medical_private.documents f where f.case_id=c.id),'[]'));
   elsif action='get_document' then
     select * into doc from coachpro_medical_private.documents f where f.id=(a->>'document_id')::uuid and f.case_id=c.id;
     if not found then raise exception 'Document inaccessible' using errcode='42501';end if;
     insert into coachpro_medical_private.audit(club_id,team_id,actor_id,action,target_id) values(cl,tm,u,'read_document',doc.id);
     return jsonb_build_object('id',doc.id,'mime',doc.mime,'file_name',doc.file_name,'data',encode(doc.file_data,'base64'));
   elsif action='add_document' then
     st:=a->>'kind';mime:=a->>'mime';txt:=trim(coalesce(a->>'file_name',''));
     if st not in ('certificate','exam','report','other') or mime not in ('application/pdf','image/jpeg','image/png') or length(txt) not between 1 and 160 or length(coalesce(a->>'data',''))>2796210 then raise exception 'Document invalide ou supérieur à 2 Mo';end if;
     raw:=decode(a->>'data','base64');
     if raw is null or octet_length(raw) not between 4 and 2097152 or not (
       (mime='application/pdf' and substring(raw from 1 for 5)=decode('255044462d','hex')) or
       (mime='image/jpeg' and substring(raw from 1 for 3)=decode('ffd8ff','hex')) or
       (mime='image/png' and substring(raw from 1 for 8)=decode('89504e470d0a1a0a','hex'))) then raise exception 'Format du document non reconnu';end if;
     insert into coachpro_medical_private.documents(case_id,kind,file_name,mime,file_data,uploaded_by) values(c.id,st,txt,mime,raw,u) returning id into rid;
   elsif action='update_case' then
     if c.closed_at is not null then raise exception 'Dossier clôturé : ajouter une correction au journal ou ouvrir un nouveau dossier.'; end if;
     if (a->>'expected_updated_at')::timestamptz is distinct from c.updated_at then raise exception 'Dossier modifié entre-temps : actualise avant de réessayer'; end if;
     txt:=trim(coalesce(a->>'title',''));new_status:=a->>'status';cert:=a->>'certificate_status';
     exp:=nullif(a->>'expected_return','')::date;nv:=nullif(a->>'next_visit','')::date;cd:=nullif(a->>'certificate_date','')::date;ce:=nullif(a->>'certificate_expiry','')::date;
     if length(txt) not between 1 and 200 or new_status not in ('unavailable','adapted','training','available') or cert not in ('non_fourni','recu','a_renouveler','non_requis') then raise exception 'Données de dossier invalides'; end if;
     if new_status='available' and (coalesce((a->>'ack_clearance')::boolean,false) is false or length(trim(coalesce(a->>'clearance_reference','')))<3 or cert not in ('recu','non_requis') or (ce is not null and ce<current_date)) then raise exception 'Retour complet : confirmation professionnelle, référence de décision et certificat valide ou déclaré non requis obligatoires'; end if;
     update coachpro_medical_private.cases set title=txt,body_region=left(coalesce(a->>'body_region',''),100),side=coalesce(a->>'side',''),
     circumstances=left(coalesce(a->>'circumstances',''),8000),assessment=left(coalesce(a->>'assessment',''),12000),clinical_plan=left(coalesce(a->>'clinical_plan',''),12000),
     status=new_status,sport_restrictions=left(coalesce(a->>'sport_restrictions',''),500),
     expected_return=exp,next_visit=nv,certificate_status=cert,certificate_date=cd,certificate_expiry=ce,
     clearance_reference=left(coalesce(a->>'clearance_reference',''),1000),updated_by=u,updated_at=clock_timestamp(),closed_at=case when new_status='available' then clock_timestamp() else null end
     where id=c.id;
     -- Only neutral availability fields are copied to the existing sports workflow.
     update public.medical_records set expected_return=exp,certificate_status=cert,actual_return=case when new_status='available' then current_date else null end,updated_by=u,updated_at=now() where id=c.legacy_id and club_id=cl and player_id=c.player_id;
     if c.status<>new_status then
       insert into coachpro_medical_private.events(case_id,event_date,kind,observations,author_id) values(c.id,current_date,'status',c.status||' → '||new_status,u);
     end if;
   else
     st:=a->>'kind';d:=(a->>'event_date')::date;
     if st not in ('assessment','treatment','rehab','test','referral','followup','correction') or d is null or d>current_date or d<c.onset or (c.closed_at is not null and st<>'correction') then raise exception 'Type ou date de séance invalide'; end if;
     if length(trim(coalesce(a->>'observations','')||coalesce(a->>'intervention','')||coalesce(a->>'response','')||coalesce(a->>'next_plan','')))=0 then raise exception 'Renseigne une observation ou un acte'; end if;
     insert into coachpro_medical_private.events(case_id,event_date,kind,pain,observations,intervention,response,next_plan,author_id)
     values(c.id,d,st,nullif(a->>'pain','')::int,left(coalesce(a->>'observations',''),8000),left(coalesce(a->>'intervention',''),8000),left(coalesce(a->>'response',''),8000),left(coalesce(a->>'next_plan',''),8000),u) returning id into rid;
   end if;
 else raise exception 'Action inconnue';
 end if;
 insert into coachpro_medical_private.audit(club_id,team_id,actor_id,action,target_id) values(cl,tm,u,action,rid);
 return jsonb_build_object('id',rid,'ok',true);
end
$$;
