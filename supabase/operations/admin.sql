-- Operator-only psql script, not an application endpoint or an automatic migration.
-- Run only after checking the linked project is loc-staging. No real identity is stored here.
-- psql prompts/variables: admin_uuid=<verified auth UUID>, admin_email=<confirmed email>
begin;
select set_config('loc.admin_uuid', :'admin_uuid', true);
select set_config('loc.admin_email', :'admin_email', true);
do $$
declare target uuid:=current_setting('loc.admin_uuid')::uuid;
begin
 if not exists(select 1 from auth.users where id=target and lower(email)=lower(current_setting('loc.admin_email')) and email_confirmed_at is not null) then raise exception 'verified_admin_identity_required'; end if;
 insert into public.loc_admins(user_id) values(target) on conflict do nothing;
end $$;
commit;
-- To revoke after verifying the same target: delete from public.loc_admins where user_id=:'admin_uuid'::uuid;
-- Audit/content rows remain intact after revocation with migration006.
