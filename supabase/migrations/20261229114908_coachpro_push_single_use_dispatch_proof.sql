-- One-time, short-lived dispatch proof. No reusable credential is placed in pg_net.
create table coachpro_push_private.run_tokens(
  digest bytea primary key,
  expires_at timestamptz not null,
  used boolean not null default false
);
alter table coachpro_push_private.run_tokens enable row level security;
revoke all on coachpro_push_private.run_tokens from public,anon,authenticated;
create or replace function coachpro_push_private.worker_allowed(p_token text)
returns boolean language sql stable security invoker set search_path='' as $$
 select coalesce(length(p_token)=64 and exists(select 1 from coachpro_push_private.run_tokens
 where digest=extensions.digest(p_token,'sha256') and used and expires_at>now()),false)
$$;
create function public.coachpro_push_worker_start(p_token text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if coalesce(p_token,'') !~ '^[a-f0-9]{64}$' then return false; end if;
 update coachpro_push_private.run_tokens set used=true where digest=extensions.digest(p_token,'sha256') and not used and expires_at>now();
 return found;
end
$$;
revoke all on function public.coachpro_push_worker_start(text) from public,anon,authenticated;
grant execute on function public.coachpro_push_worker_start(text) to service_role;
create function coachpro_push_private.dispatch()
returns bigint language plpgsql security invoker set search_path='' as $$
declare token text; req bigint;
begin
 token:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
 insert into coachpro_push_private.run_tokens(digest,expires_at) values(extensions.digest(token,'sha256'),now()+interval '4 minutes');
 -- Expired technical run tokens only; never business records.
 delete from coachpro_push_private.run_tokens where expires_at<now()-interval '1 day';
 select net.http_post(url:='https://zwlatbukmunifussdber.supabase.co/functions/v1/coachpro-mobile-push',
 headers:=jsonb_build_object('Content-Type','application/json','x-coachpro-push-token',token),
 body:='{}'::jsonb,timeout_milliseconds:=120000) into req;
 return req;
end
$$;
revoke all on function coachpro_push_private.dispatch() from public,anon,authenticated;
