-- Store the VAPID private JWK AES-encrypted using the dedicated Vault secret.
-- This avoids inserting a new Vault row from PostgREST; the wrapping key is never transmitted.
alter table coachpro_push_private.settings add column private_key_cipher bytea;
create or replace function public.coachpro_push_worker_keys(p_token text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare cipher bytea; pub text; wrap text;
begin
 if not coachpro_push_private.worker_allowed(p_token) then raise exception 'Unauthorized' using errcode='42501'; end if;
 select public_key,private_key_cipher into pub,cipher from coachpro_push_private.settings where singleton=true;
 if cipher is not null then
  select decrypted_secret into wrap from vault.decrypted_secrets where name='coachpro_push_cron_token_v1' limit 1;
 end if;
 return jsonb_build_object('public_key',pub,'private_jwk',case when cipher is null then null else extensions.pgp_sym_decrypt(cipher,wrap)::jsonb end);
end
$$;
create or replace function public.coachpro_push_worker_init_text(p_token text,p_public_key text,p_private_text text)
returns boolean language plpgsql security definer set search_path='' as $$
declare j jsonb; wrap text;
begin
 if not coachpro_push_private.worker_allowed(p_token) then raise exception 'Unauthorized' using errcode='42501'; end if;
 j:=p_private_text::jsonb;
 if p_public_key !~ '^[A-Za-z0-9_-]{87}$' or j->>'kty'<>'EC' or j->>'crv'<>'P-256'
 or coalesce(j->>'d','') !~ '^[A-Za-z0-9_-]{43}$' then raise exception 'Invalid key' using errcode='22023'; end if;
 select decrypted_secret into wrap from vault.decrypted_secrets where name='coachpro_push_cron_token_v1' limit 1;
 if wrap is null then raise exception 'Key wrapping unavailable' using errcode='55000'; end if;
 update coachpro_push_private.settings set public_key=p_public_key,private_key_cipher=extensions.pgp_sym_encrypt(p_private_text,wrap,'cipher-algo=aes256')
 where singleton=true and public_key is null;
 return found;
end
$$;
revoke all on function public.coachpro_push_worker_init(text,text,jsonb) from service_role;
