create or replace function public.coachpro_push_worker_batch(p_token text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d coachpro_push_private.devices%rowtype; outbox jsonb:='[]'::jsonb; keys text[]; claim uuid;
 old_sub text:=coalesce(current_setting('request.jwt.claim.sub',true),''); old_claims text:=coalesce(current_setting('request.jwt.claims',true),''); day_local date;
begin
 if not coachpro_push_private.worker_allowed(p_token) then raise exception 'Unauthorized' using errcode='42501'; end if;
 update coachpro_push_private.settings set last_run_at=now() where singleton=true;
 if not exists(select 1 from coachpro_push_private.settings where enabled and public_key is not null) then return outbox; end if;
 for d in select * from coachpro_push_private.devices x where x.active and x.next_check<=now() and (x.lease_until is null or x.lease_until<now())
  order by x.next_check,x.id limit 30 for update skip locked
 loop
  begin
   -- Exact identity, membership, and live Supabase session are revalidated each dispatch.
   perform set_config('request.jwt.claim.sub',d.user_id::text,true);
   perform set_config('request.jwt.claims',jsonb_build_object('sub',d.user_id,'session_id',d.session_id,'role','authenticated')::text,true);
   if not coachpro_push_private.live_session(d.user_id,d.session_id) or not coachpro_push_private.scope_ok(d.club_id,d.team_id) then
    update coachpro_push_private.devices set active=false,last_result='session_ended',lease=null,lease_until=null,test_requested=false where id=d.id;
    continue;
   end if;
   day_local:=(now() at time zone d.timezone)::date;
   select coalesce(array_agg(n.notice_key),'{}'::text[]) into keys from public.coachpro_notifications(d.club_id,d.team_id,day_local) n
    where not n.is_read and not exists(select 1 from coachpro_push_private.delivery v where v.device_id=d.id and v.binding=d.binding and v.notice_key=n.notice_key);
   if cardinality(keys)=0 and not d.test_requested then
    update coachpro_push_private.devices set next_check=now()+interval '4 minutes',lease=null,lease_until=null where id=d.id; continue;
   end if;
   claim:=gen_random_uuid();
   update coachpro_push_private.devices set lease=claim,lease_until=now()+interval '4 minutes',leased_keys=keys,leased_test=d.test_requested,next_check=now()+interval '4 minutes' where id=d.id;
   outbox:=outbox||jsonb_build_array(jsonb_build_object('id',d.id,'lease',claim,'endpoint',d.endpoint,'p256dh',d.p256dh,'auth',d.auth_key,'test',d.test_requested));
  exception when others then
   update coachpro_push_private.devices set next_check=now()+interval '15 minutes',last_result='error' where id=d.id;
  end;
 end loop;
 perform set_config('request.jwt.claim.sub',old_sub,true);
 perform set_config('request.jwt.claims',old_claims,true);
 return outbox;
end
$$;

