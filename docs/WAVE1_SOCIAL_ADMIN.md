# Wave 1: social, shop, and admin

## Deploy

Apply Supabase migrations in filename order through `202612090005_social_shop_admin.sql`. The migration extends the existing account, wallet, inventory, and notification contracts; it does not create parallel friends, shop, or inbox tables.

Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the deployment environment. Do not expose a service role key to the web app.

## Provision administrators

Admin access is granted by a trusted operator through the Supabase SQL editor or another server-only administrative channel after verifying the account UUID:

```sql
insert into public.loc_admins (user_id)
values ('<verified-auth-user-uuid>')
on conflict (user_id) do nothing;
```

Revoke access with `delete from public.loc_admins where user_id = '<verified-auth-user-uuid>';`. Never expose writes to `loc_admins` through a client route. `/admin` checks `loc_is_admin()` on the server for every protected API operation; the page itself is not an authorization boundary.

## Validate locally

`node --test tests/social-admin.test.mjs` applies migrations 001–005 in PGlite and exercises friend requests, notification read receipts, public-space consent, gifting, idempotent purchase, admin-only publishing, catalog synchronization, and audit records. This is a local database simulation and does not verify a deployed Supabase project or real user accounts.

Before announcing online completion, apply the migrations to the target Supabase project and exercise the user flows with test accounts there.
