# Environment variables — source audited 2026-12-10

Auth, wallet and social use `src/lib/runtime-config.ts` via server routes. Source accepts these public-key names in priority order:

| Variable | Purpose |
|---|---|
| SUPABASE_URL, NEXT_PUBLIC_SUPABASE_URL | Supabase URL; first takes priority |
| SUPABASE_PUBLISHABLE_KEY | Preferred public key, `sb_publishable_...` |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Alias actually configured on Vercel Preview |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY | Supabase integration alias |
| SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_ANON_KEY | Legacy aliases, accept publishable or legacy anon JWT |
| APP_ORIGIN | Exact canonical origin for CSRF/email; HTTPS on staging |
| LOC_ENVIRONMENT | development/staging; production deploy blocked |
| VERCEL_ENV, VERCEL_BRANCH_URL, VERCEL_URL | Platform supplied; Preview-only origin bootstrap |
| NODE_ENV | Next.js supplied; Secure cookies in production runtime |

The config checker rejects conflicting aliases, placeholders and privileged keys. New publishable keys go in `apikey`, never the Bearer header; only a user's access JWT goes in Bearer. Verified with request fixtures; real Auth remains unverified.

Optional AI route (`api/fortune/interpret`) additionally reads `OPENAI_API_KEY`, `OPENAI_MODEL`, `SUPABASE_SERVICE_ROLE_KEY` (legacy server-only JWT for the shared limiter), `AI_RATE_LIMIT_HMAC_KEY` (optional, defaults to service key). Without complete AI/quota configuration, it returns static fallback with unavailable status. Auth/wallet do not need privileged keys. The Vercel variable `SUPABASE_SECRET_KEY` is currently unused by source; its presence does not prove AI or database readiness. No SMTP password is read by Next.js: configure SMTP directly in Supabase Auth.

Test-only: LOC_TEST_ARTIFACTS, LOC_BROWSER_CHANNEL, LOC_TEST_ORIGIN, LOC_TEST_PROJECT_REF, LOC_ALLOW_TEST_MUTATIONS, LOC_TEST_EMAIL_A, LOC_TEST_PASSWORD_A, LOC_TEST_EMAIL_B, LOC_TEST_PASSWORD_B. Optional LOC_TEST_PROTECTION_BYPASS supplies a Vercel Preview automation header to the test runner only; never expose it through NEXT_PUBLIC. Put account credentials directly into ignored `.env.local`; no chat or Git.

`.env.local`, all `.env*` except `.env.example`, `.vercel` and Supabase temporary files are ignored. Vercel CLI created an ignored local OIDC credential; it was not printed or committed. `config:check` prints presence/errors only. Local app variables are not yet filled; Preview variables exist in Vercel metadata, not pulled into logs.

Cập nhật live: canonical SUPABASE_PUBLISHABLE_KEY và4biến QA đã được điền trực tiếp vào ignored .env.local; config check PASS. Script setup operator có guard LOC_APPROVE_CREATE_QA bằng ref, chỉ đặt transient sau user approval; không phải env web/deploy. LOC_TEST_PROTECTION_BYPASS cũng chỉ transient trong test wrapper, luôn thu hồi. Key quản trị setup không được ghi env hoặc file.
