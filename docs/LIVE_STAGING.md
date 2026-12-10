# Live staging — 2026-12-10

## Verified service metadata

- Supabase project authorized by user: `viet-zero/loc-staging`, ref `btglolctzfhcuaaqugfj`, URL `https://btglolctzfhcuaaqugfj.supabase.co`. CLI currently lacks an authenticated session; no cloud migration claimed.
- Live anonymous provider probe on Preview: Auth reachable with the configured Publishable Key, exact host `btglolctzfhcuaaqugfj.supabase.co`; catalog reports schema-missing (PGRST205/42P01). Recorded in `evidence/staging-live/provider-probe.json`. This does not prove authenticated flows.
- Vercel authenticated team `viet-zero`, project `loc-staging`, ID `prj_oo4v3yS5SdeULs9tC33lofhjJR45`, GitHub `viet-zero/L-c`, root `./`.
- Existing deployment `dpl_4kr4QWjnBYjeGpki8ngvR32HH8XT` is READY, branch main, SHA `a714f22f4a33b98ac58e1fe966c56564737e8308`. It predates Wave2. Metadata: `evidence/staging-live/vercel-before.json`.
- Existing alias `https://loc-staging.vercel.app` belongs to Vercel's Production target. The application project is for staging, but this target is not updated in this task; all new deployments use Preview.
- Vercel Preview variables: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY (values hidden). LOC_ENVIRONMENT=staging added to Preview only. Source now supports the actual publishable variable name.

## Safe migration procedure

Finish normal CLI login, verify `projects list`, link the authorized ref, run the read-only catalog query and inspect remote migration history. CLI3 defaults local even when linked: every database/migration command must explicitly use `--remote=btglolctzfhcuaaqugfj`. Use `--skip-vault` for db push. Never reset, repair history blindly, alter applied migrations, or pull production configuration.

Expected source order: five 20261209 migrations, `202612100001_shared_ai_limits.sql`, `202612100006_online_hardening.sql`. Seed uses ON CONFLICT DO NOTHING. Stop on unknown tables/history drift; catalog query records RLS, grants, function fingerprints and triggers without player data. No cloud DDL has run yet. Read-only catalog SQL was syntax-checked against the complete embedded chain:26tables,38functions,17policies,6triggers; all26LOC tables have RLS.

## Tested integrated source

Cherry-picked content/audio commit `9a35f9d` as `abea0b5`, keeping server daily claims and account isolation. Reviewed root art/UI/QA snapshot added six backgrounds, distinct art for all14 scenes, responsive scene controls and QA assertions. The original checkout remains dirty and untouched. Historical incoming QA reports are under `evidence/staging-live/incoming-qa`; they describe their own older checkout.

Typecheck/lint PASS; unit36 PASS; PostgreSQL embedded4 PASS; production build PASS; client bundle scan PASS; production guard blocks as expected. Edge E2E PASS:14activities, two skins, reload, day/night, offline, responsive widths, slow/failed art, account isolation fixture. Logs and current screenshots: `evidence/staging-live`. Fixtures/embedded SQL do not prove live Supabase behavior or multi-connection concurrency.

## Preview deployment and HTTPS

Git push triggered automatic Preview deployment for `f033671`; diagnostics commit `f0aaf29` and latest source `630496c` also reached READY. Source deployment metadata is recorded in vercel-source-final.json. Canonical branch URL: `https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app`. APP_ORIGIN is set only for this Preview branch. Package engines and build log confirm Node24; project setting was aligned to24. The initial deployment metadata still recorded its previous26 setting.

HTTPS browser smoke opened the real map/tree scene, found14activity cards, and observed no JavaScript runtime errors. Anonymous wallet returned401 with no-store/private. Provider probe returned503 because catalog schema is missing. Catalog initially returned500; source now maps this dependency failure to503 instead of reporting a generic internal error. Raw health without a probe remains configured-unverified. Evidence includes HTTPS screenshots, smoke JSON and provider probe JSON. No bypass credential is committed. Preview is protected by Vercel Authentication: a request with redirects disabled returns302. Initial health fetch followed that authentication redirect, so its status200 did not prove public access; evidence now records the explicit302 check. HTTPS browser/API smoke used an authorized temporary automation bypass. The bypass created at1796905502870 was revoked and its local cookie jar removed; evidence records count0. No Vercel protection setting was disabled. A final two-request check used a new temporary bypass, immediately revoked in a finally block: first probe302 (not counted as provider success), then catalog503/UNAVAILABLE as expected. Cleanup again verified count0.

The Auth session route now calls the idempotent own-wallet bootstrap before reading its profile, allowing Auth users created before migrations to log in. Embedded SQL confirms one welcome ledger entry across repeat bootstrap calls; no user data or balances are overwritten.

## Still requires real evidence

Supabase CLI login, reviewed cloud migration and postflight; two confirmed test accounts saved in ignored env; real session/login/logout/refresh, progress import, wallet transfer/idempotency/refund, shop/gifts/friends; Auth URL allowlist/templates/SMTP/email recovery; authorized admin UUID and grant/revoke; physical-device QR/sensors; runtime logs and rollback drill. Storage has no upload consumer and no bucket is opened.

Production remains blocked. No service secret is stored in this document. An automatic approval review rejected a combined Preview/Production environment pull before execution; that operation was abandoned. Continued work uses metadata and Preview configuration only.
