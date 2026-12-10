# IMPLEMENTATION ROADMAP — integrated Wave2

1. Completed locally: registries/two maps/14 activities,15fish, ritual/pet/motion/event engines, full fortune content/audio/art; online Auth/economy/social/admin source, account isolation and private cache hardening. Evidence: docs/LIVE_STAGING.md and docs/evidence/staging-live.
2. In progress: push reviewed integration branch; Vercel Git Preview from the exact commit; verify HTTPS and anonymous API/security headers.
3. Blocked on access: Supabase CLI session, catalog/history review, authorized staging migration + seed, postflight RLS/grant audit.
4. Blocked on test setup: two confirmed test accounts, SMTP sender/domain and Auth URLs; run test:online and record each live flow. Admin requires a specifically authorized UUID.
5. Follow-up ownership: lead owns shared shell/config/contracts/migrations/lockfile; activity/art owners only isolated module/assets; QA owns tests/evidence. Receive commits through review, preserve every worktree. See OWNERSHIP.md.
6. Release: physical-device checks, logs/rollback and acceptance sign-off before any production release. Build success alone is not release acceptance.
