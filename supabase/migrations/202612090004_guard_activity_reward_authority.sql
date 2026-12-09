-- Only a trusted server may validate completion and grant transferable online Xu.
-- Nonces prove issuance, not completion. Do not let an authenticated client self-claim.
revoke execute on function public.loc_claim_activity_reward(text, uuid) from authenticated;
grant execute on function public.loc_claim_activity_reward(text, uuid) to service_role;
