-- Operator-only psql script. Run only for the authorized staging project after identity review.
-- Required psql variables: admin_uuid, admin_email, admin_action (grant|revoke).
-- No credentials or user identity are stored in this file.
\set ON_ERROR_STOP on
begin;
select set_config('loc.admin_uuid', :'admin_uuid', true);
select set_config('loc.admin_email', :'admin_email', true);
select set_config('loc.admin_action', :'admin_action', true);
do $$
declare
 target uuid:=current_setting('loc.admin_uuid')::uuid;
 operation text:=current_setting('loc.admin_action');
 changed integer;
begin
 if operation not in ('grant','revoke') then raise exception 'invalid_admin_operation'; end if;
 if not exists(select 1 from auth.users where id=target and lower(email)=lower(current_setting('loc.admin_email')) and email_confirmed_at is not null) then
  raise exception 'verified_admin_identity_required';
 end if;
 if not exists(select 1 from public.loc_profiles where id=target) then raise exception 'admin_profile_not_ready'; end if;
 if operation='grant' then
  insert into public.loc_admins(user_id) values(target) on conflict do nothing;
 else
  delete from public.loc_admins where user_id=target;
 end if;
 get diagnostics changed=row_count;
 if changed=1 then
  insert into public.loc_admin_audit(actor_id,action,details)
   values(target,'membership.'||operation,jsonb_build_object('targetUserId',target,'operatorDbRole',session_user,'source','operator-psql'));
 end if;
end $$;
commit;
-- actor_id is the designated target profile; details.operatorDbRole identifies the database operator.
-- Revoke preserves content/audit references after migration006. Repeated grant/revoke is a no-op.
