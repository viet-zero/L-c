# GAP_MATRIX — Wave2, 2026-12-10

Live evidence is separate from embedded/fixture tests. Details: docs/LIVE_STAGING.md and docs/WAVE2_ACCEPTANCE.md.

| Requirement | Source / evidence | Actual status | Owner / blocker |
|---|---|---|---|
| Git and all tab work | Wave2 branch;9a35 content cherry-pick, reviewed root art/UI/QA snapshot | Pushed integrated source; original worktrees preserved | Lead receives later changes through review |
| Maps/14activities/content/art | Registry→scene→activity;6new backgrounds,64IChing/78Tarot,audio | Local Edge E2E14/14 PASS; HTTPS map/tree smoke PASS | Physical mobile review pending |
| Configuration/Publishable Key | runtime-config,.env.example,ENVIRONMENT.md | Actual Vercel alias supported; Auth anonymous probe reachable on exact authorized host | Supabase CLI session still missing |
| Migration/RLS/RPC/triggers | 7ordered migrations, audit/catalog.sql,4DB tests | Embedded26tables allRLS,38functions,17policies,6triggers; live catalog schema-missing | Lead needs CLI login before review/apply/postflight |
| Auth/SMTP/recovery | AccountPanel,callback,templates; canonical Preview origin | Provider reachable; login/signup/session refresh/email not tested live | Confirmed test accounts and SMTP configuration |
| Guest/account progress | Owner marker,session generation,no coin import | DB + browser isolation fixtures PASS | Two-account real sync pending |
| Wallet/QR/daily/history | UI/API/RPC;server daily,atomic transfer/idempotency | LocalDB/QR/fixture PASS; anonymous HTTPS wallet401,no-store/private | Real transactions/concurrency/camera pending |
| Friends/shop/gifts/inventory | CommunityHub→actual API/schema | SQL tests PASS; HTTPS shop dependency failure503 after migration-not-ready mapping | Schema + two test accounts |
| Admin/privacy/anti-fraud | Hardening006,server admin gate,reward verifier fails closed | Local grants/revocation/publish tests PASS | Authorized UUID missing; no live admin grant |
| SW/privacy | SWv6,small precache,private/API/Auth network-only | Privacy unit/offline E2E PASS; HTTPS private header observed | Physical device/cache review remains |
| Vercel/GitHub | viet-zero/loc-staging;Preview automatic from loc/wave2-online | READY exact source SHA verified; main alias still olda714f22 | Final deployment metadata in staging-live evidence |
| Storage | No player upload consumer | No public bucket opened | Separate feature/policy required |
| Release/rollback | Production guard,preflight,ops guides | Local build/security checks PASS; online incomplete | No production release; SMTP/admin/device/rollback acceptance pending |
