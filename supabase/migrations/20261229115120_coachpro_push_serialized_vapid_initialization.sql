create function public.coachpro_push_worker_init_text(p_token text,p_public_key text,p_private_text text)
returns boolean language sql security invoker set search_path='' as $$
 select public.coachpro_push_worker_init(p_token,p_public_key,p_private_text::jsonb)
$$;
revoke all on function public.coachpro_push_worker_init_text(text,text,text) from public,anon,authenticated;
grant execute on function public.coachpro_push_worker_init_text(text,text,text) to service_role;