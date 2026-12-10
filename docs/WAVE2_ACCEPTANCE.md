# Wave2 acceptance — 2026-12-10

Authorized Supabase staging `btglolctzfhcuaaqugfj`, Vercel `viet-zero/loc-staging`. Live evidence: `LIVE_STAGING.md`. Production is not approved.

| # | Check | Evidence/status |
|---|---|---|
|1|Git/worktrees|Audited, preserved, reviewed content/art/QA integration; no resets/cleans|
|2|Docs/source|CONTRACTS,OWNERSHIP,GAP_MATRIX,IMPLEMENTATION_ROADMAP updated|
|3|Environment|Exact publishable aliases supported; ignored local secrets; no values printed|
|4|Environments|Dev local; staging target recorded; production disabled|
|5|Migrations/RLS/RPC/triggers|Embedded full chain PASS; catalog audit query validated locally|
|6|Cloud apply|BLOCKED: CLI Access token not provided; no cloud DDL; live catalog schema missing|
|7|Auth connection|Live anonymous Auth settings reachable on authorized project; user session not tested|
|8|SMTP/email/recovery|Templates/URLs documented; provider/domain/delivery unverified|
|9|Signup/login/logout/refresh|Source + unit/fixtures PASS; real accounts still needed|
|10|Guest sync|Local SQL + A/logout/B fixture PASS; real sync pending|
|11|Wallet/transfers/daily/QR/history|Local SQL/QR/browser fixtures PASS; HTTPS guest401/private; real transactions pending|
|12|Friends/gifts/shop/inventory|SQL PASS; cloud blocked by schema; no live success claim|
|13|Admin|Local authorization/revoke/rollback PASS; no authorized UUID, no real grant|
|14|Concurrent/idempotent/anti-fraud|SQL row locks/replay + denied client reward; multi-connection hosted test pending|
|15|Service worker/private cache|Unit/offline E2E PASS; HTTPS no-store/private on wallet|
|16|HTTPS/Git deploy|Git pushes trigger Preview, READY SHA verified; real browser screenshots|
|17|Logs/security/rollback|Build/client scan/production guard PASS; no JS errors in HTTPS smoke; full DB/Auth logs and rollback drill pending|
|18|Release guide|SETUP_STAGING_VI,ENVIRONMENT,OPERATIONS,LIVE_STAGING; production blocked|

`npm run test:online` requires two confirmed, dedicated staging accounts placed directly into ignored `.env.local`. It transfers/refunds101Xu, retains audit, claims daily, imports progress, buys/gifts a lantern, accepts friendship and checks a non-admin denial. These are controlled changes to test accounts, not a read-only test. Never use production accounts. No account is auto-created or deleted.

Anonymous probes, mock API fixtures, embedded PostgreSQL and build success do not satisfy authenticated online acceptance. SMTP, QR camera/motion on physical devices, authorized admin and rollback need separate evidence.

Preview Deployment Protection remains enabled. The runner accepts optional LOC_TEST_PROTECTION_BYPASS in ignored local settings, refuses redirects, and verifies the actual live provider host with the read-only probe before any account mutations. The temporary bypass used for HTTPS smoke was revoked.
