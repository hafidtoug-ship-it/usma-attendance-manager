-- Additive infrastructure. Business records and existing notification receipts are unchanged.
create schema coachpro_push_private;
revoke all on schema coachpro_push_private from public,anon,authenticated;
create table coachpro_push_private.settings(
  singleton boolean primary key default true check(singleton),
  enabled boolean not null default false,
  public_key text,
  last_run_at timestamptz
);
insert into coachpro_push_private.settings(singleton) values(true);
create table coachpro_push_private.devices(
  id uuid primary key default gen_random_uuid(),
  binding uuid not null default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  club_id uuid not null references public.clubs(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  session_id uuid not null,
  endpoint text not null unique check(char_length(endpoint) between 30 and 2048),
  p256dh text not null check(p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth_key text not null check(auth_key ~ '^[A-Za-z0-9_-]{22}$'),
  timezone text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  next_check timestamptz not null default now(),
  lease uuid,
  leased_keys text[] not null default '{}',
  leased_test boolean not null default false,
  lease_until timestamptz,
  test_requested boolean not null default false,
  last_test_at timestamptz,
  last_result text not null default 'active',
  last_success_at timestamptz,
  failures integer not null default 0
);
create index push_devices_due_idx on coachpro_push_private.devices(next_check) where active;
create index push_devices_user_idx on coachpro_push_private.devices(user_id);
create table coachpro_push_private.delivery(
  device_id uuid not null references coachpro_push_private.devices(id) on delete cascade,
  binding uuid not null,
  notice_key text not null check(length(notice_key) between 4 and 180),
  delivered_at timestamptz not null default now(),
  primary key(device_id,binding,notice_key)
);
alter table coachpro_push_private.settings enable row level security;
alter table coachpro_push_private.devices enable row level security;
alter table coachpro_push_private.delivery enable row level security;
revoke all on all tables in schema coachpro_push_private from public,anon,authenticated;
-- Dedicated secret, generated in Vault. Never a general service role credential.
select vault.create_secret(replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-',''),'coachpro_push_cron_token_v1','CoachPro dedicated push scheduler token');

create function coachpro_push_private.worker_allowed(p_token text)
returns boolean language sql stable security invoker set search_path='' as $$
 select coalesce(length(p_token)=64 and exists(select 1 from vault.decrypted_secrets
  where name='coachpro_push_cron_token_v1' and extensions.digest(decrypted_secret,'sha256')=extensions.digest(p_token,'sha256')),false)
$$;
create function coachpro_push_private.live_session(p_user uuid,p_session uuid)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from auth.sessions s join auth.users u on u.id=s.user_id
 where s.id=p_session and s.user_id=p_user and (s.not_after is null or s.not_after>now())
 and (u.banned_until is null or u.banned_until<now()) and u.deleted_at is null)
$$;
create function coachpro_push_private.scope_ok(p_club uuid,p_team uuid)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.teams t where t.id=p_team and t.club_id=p_club)
 and public.coachpro_notification_scope(p_club,p_team)
$$;
create function public.coachpro_push_config()
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('public_key',s.public_key,'ready',s.enabled and s.public_key is not null,
 'scheduler_ok',coalesce(s.last_run_at>now()-interval '20 minutes',false))
 from coachpro_push_private.settings s where auth.uid() is not null
$$;
revoke all on function public.coachpro_push_config() from public,anon,authenticated;
grant execute on function public.coachpro_push_config() to authenticated;

-- The only account-facing device API: no listing of endpoint/key data.
-- A signed Supabase session ID and exact active membership are mandatory.
create function public.coachpro_push_device(p_action text,p_club uuid,p_team uuid,p_endpoint text,
 p_p256dh text default null,p_auth text default null,p_timezone text default 'Africa/Algiers')
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); sid uuid; d coachpro_push_private.devices%rowtype; key_value text; current_day date; tz text; now_at timestamptz:=now();
begin
 if u is null or coalesce(auth.jwt()->>'session_id','') !~ '^[0-9a-fA-F-]{36}$' then raise exception 'Session requise' using errcode='42501'; end if;
 sid:=(auth.jwt()->>'session_id')::uuid;
 if not coachpro_push_private.live_session(u,sid) then raise exception 'Session expirée' using errcode='42501'; end if;
 if p_endpoint is null or length(p_endpoint)>2048 or p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com)/[^[:space:]#]+$'
 then raise exception 'Service push non pris en charge' using errcode='22023'; end if;
 if p_action not in ('register','status','disable','test') then raise exception 'Action invalide' using errcode='22023'; end if;
 if p_action<>'disable' and not coachpro_push_private.scope_ok(p_club,p_team) then raise exception 'Équipe non autorisée' using errcode='42501'; end if;
 select * into d from coachpro_push_private.devices x where x.endpoint=p_endpoint for update;
 if p_action='register' then
  select s.public_key into key_value from coachpro_push_private.settings s where s.enabled;
  if key_value is null then raise exception 'Serveur push en préparation' using errcode='55000'; end if;
  if p_p256dh is null or p_auth is null or p_p256dh !~ '^[A-Za-z0-9_-]{87}$' or p_auth !~ '^[A-Za-z0-9_-]{22}$' then raise exception 'Abonnement invalide' using errcode='22023'; end if;
  if p_timezone is not null and length(p_timezone)<=64 and exists(select 1 from pg_catalog.pg_timezone_names z where z.name=p_timezone) then tz:=p_timezone; else tz:='Africa/Algiers'; end if;
  if d.id is not null and (d.p256dh<>p_p256dh or d.auth_key<>p_auth) then raise exception 'Abonnement à renouveler' using errcode='42501'; end if;
  if d.id is not null and d.active and d.user_id=u and d.session_id=sid and d.club_id=p_club and d.team_id=p_team then
   update coachpro_push_private.devices set timezone=tz where id=d.id;
   return jsonb_build_object('active',true,'state',d.last_result,'last_success',d.last_success_at);
  end if;
  if (select count(*) from coachpro_push_private.devices x where x.user_id=u and x.active and x.endpoint<>p_endpoint)>=8 then raise exception 'Limite de 8 appareils actifs' using errcode='54000'; end if;
  -- Ensure concurrency does not create duplicate bindings.
  perform pg_advisory_xact_lock(hashtextextended(p_endpoint,0));
  select * into d from coachpro_push_private.devices x where x.endpoint=p_endpoint for update;
  if d.id is not null and (d.p256dh<>p_p256dh or d.auth_key<>p_auth) then raise exception 'Abonnement à renouveler' using errcode='42501'; end if;
  insert into coachpro_push_private.devices(user_id,club_id,team_id,session_id,endpoint,p256dh,auth_key,timezone)
    values(u,p_club,p_team,sid,p_endpoint,p_p256dh,p_auth,tz)
    on conflict(endpoint) do update set user_id=u,club_id=p_club,team_id=p_team,session_id=sid,timezone=tz,
      binding=gen_random_uuid(),active=true,created_at=now_at,next_check=now_at,lease=null,leased_keys='{}',
      lease_until=null,leased_test=false,test_requested=false,last_test_at=null,last_result='active',last_success_at=null,failures=0
    returning * into d;
  current_day:=(now_at at time zone tz)::date;
  -- Baseline visible notices only: no flood of historical notifications on opt-in.
  insert into coachpro_push_private.delivery(device_id,binding,notice_key)
    select d.id,d.binding,n.notice_key from public.coachpro_notifications(p_club,p_team,current_day) n
    on conflict do nothing;
  return jsonb_build_object('active',true,'state','active','last_success',null);
 end if;
 if d.id is null or d.user_id<>u or d.session_id<>sid or d.club_id<>p_club or d.team_id<>p_team then
  return jsonb_build_object('active',false,'state','inactive');
 end if;
 if p_action='disable' then
  update coachpro_push_private.devices set active=false,lease=null,lease_until=null,test_requested=false,last_result='inactive' where id=d.id;
  return jsonb_build_object('active',false,'state','inactive');
 end if;
 if p_action='test' then
  if not d.active then raise exception 'Active d’abord les notifications' using errcode='55000'; end if;
  if d.last_test_at is not null and d.last_test_at>now_at-interval '2 minutes' then raise exception 'Un test est déjà demandé. Patiente deux minutes.' using errcode='22023'; end if;
  update coachpro_push_private.devices set test_requested=true,last_test_at=now_at,next_check=now_at,last_result='test_pending' where id=d.id;
  return jsonb_build_object('active',true,'state','test_pending');
 end if;
 return jsonb_build_object('active',d.active,'state',d.last_result,'last_success',d.last_success_at);
end
$$;
revoke all on function public.coachpro_push_device(text,uuid,uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.coachpro_push_device(text,uuid,uuid,text,text,text,text) to authenticated;

-- Service-only RPCs. Private VAPID material exists solely in Vault, not in GitHub.
create function public.coachpro_push_worker_keys(p_token text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare k text; pub text;
begin
 if not coachpro_push_private.worker_allowed(p_token) then raise exception 'Unauthorized' using errcode='42501'; end if;
 select public_key into pub from coachpro_push_private.settings;
 select decrypted_secret into k from vault.decrypted_secrets where name='coachpro_push_vapid_private_v1';
 return jsonb_build_object('public_key',pub,'private_jwk',case when k is null then null else k::jsonb end);
end
$$;
create function public.coachpro_push_worker_init(p_token text,p_public_key text,p_private_jwk jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not coachpro_push_private.worker_allowed(p_token) then raise exception 'Unauthorized' using errcode='42501'; end if;
 if p_public_key !~ '^[A-Za-z0-9_-]{87}$' or p_private_jwk->>'kty'<>'EC' or p_private_jwk->>'crv'<>'P-256'
  or coalesce(p_private_jwk->>'d','') !~ '^[A-Za-z0-9_-]{43}$' then raise exception 'Invalid key' using errcode='22023'; end if;
 perform 1 from coachpro_push_private.settings for update;
 if exists(select 1 from coachpro_push_private.settings where public_key is not null) then return false; end if;
 perform vault.create_secret(p_private_jwk::text,'coachpro_push_vapid_private_v1','CoachPro Web Push VAPID key');
 update coachpro_push_private.settings set public_key=p_public_key;
 return true;
end
$$;

create function public.coachpro_push_worker_batch(p_token text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d coachpro_push_private.devices%rowtype; outbox jsonb:='[]'::jsonb; keys text[]; claim uuid;
 old_sub text:=coalesce(current_setting('request.jwt.claim.sub',true),''); old_claims text:=coalesce(current_setting('request.jwt.claims',true),''); day_local date;
begin
 if not coachpro_push_private.worker_allowed(p_token) then raise exception 'Unauthorized' using errcode='42501'; end if;
 update coachpro_push_private.settings set last_run_at=now();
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

create function public.coachpro_push_worker_finish(p_token text,p_id uuid,p_lease uuid,p_status integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare d coachpro_push_private.devices%rowtype; k text;
begin
 if not coachpro_push_private.worker_allowed(p_token) then raise exception 'Unauthorized' using errcode='42501'; end if;
 select * into d from coachpro_push_private.devices where id=p_id and lease=p_lease and active for update;
 if d.id is null then return false; end if;
 if p_status between 200 and 299 then
   foreach k in array d.leased_keys loop
    insert into coachpro_push_private.delivery(device_id,binding,notice_key) values(d.id,d.binding,k) on conflict do nothing;
   end loop;
   update coachpro_push_private.devices set lease=null,lease_until=null,leased_keys='{}',leased_test=false,
     test_requested=case when d.leased_test then false else test_requested end,
     last_success_at=now(),failures=0,last_result=case when d.leased_test then 'test_sent' else 'sent' end,next_check=now()+interval '4 minutes' where id=d.id;
 elsif p_status in (404,410) then
   update coachpro_push_private.devices set active=false,lease=null,lease_until=null,test_requested=false,last_result='expired' where id=d.id;
 else
   update coachpro_push_private.devices set lease=null,lease_until=null,failures=failures+1,
     last_result='retry',next_check=now()+make_interval(mins=>least(60,5*(failures+1))) where id=d.id;
 end if;
 return true;
end
$$;
revoke all on function public.coachpro_push_worker_keys(text) from public,anon,authenticated;
revoke all on function public.coachpro_push_worker_init(text,text,jsonb) from public,anon,authenticated;
revoke all on function public.coachpro_push_worker_batch(text) from public,anon,authenticated;
revoke all on function public.coachpro_push_worker_finish(text,uuid,uuid,integer) from public,anon,authenticated;
grant execute on function public.coachpro_push_worker_keys(text),public.coachpro_push_worker_init(text,text,jsonb),public.coachpro_push_worker_batch(text),public.coachpro_push_worker_finish(text,uuid,uuid,integer) to service_role;

