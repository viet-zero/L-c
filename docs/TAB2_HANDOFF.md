# TAB 2 handoff: auth, wallet, rewards

## Implemented in this checkout

- Added `202612090002_wallet_auth_rewards.sql`; the existing foundation migration is unchanged.
- Adds an Auth user trigger that creates a private profile and 120 Xu Lộc starting wallet with a matching ledger entry.
- Adds activity nonce issuance (five minute expiry, request rate limit), one-use activity reward claims, and a 100 Xu Lộc daily activity reward cap. Rewards are fixed at 5 and do not claim to prevent cheating.
- Extends the wallet RPC with reciprocal block checks and transfer rate limits; caps balance to a safely representable integer range.
- Adds transactional audit records and notification outbox entries. Service role can read/update the outbox; no client role can write wallet, ledger, audit, or outbox tables directly.
- Existing transfer RPC keeps recipient validation, positive integer/range checks, self-transfer rejection, idempotency, stable wallet lock order, daily spend cap and atomic ledger updates.

## Local verification

Both migrations applied successfully to local PGlite with minimal `auth.users`, `auth.uid()`, `anon`, and `authenticated` stubs. Exercised two-user transfer and retry idempotency, blocked transfer rejection, activity claim and replay rejection, and negative amount rejection.

`npm run typecheck` and `npm run build` currently fail on existing TypeScript errors in `src/festival/world.ts` (including an undefined `stops` reference and `never[]` hotspot typing). The production bundle compiled before Next.js stopped at type checking.

## Still required before TAB 2 acceptance

- This repository still has no Supabase Auth client/session routes, refresh/logout/profile endpoints, wallet HTTP routes, or wallet UI. The migration supplies database RPCs only.
- No Supabase URL/key or online project was available here. Apply the migration to a disposable Supabase project and verify Auth trigger, RLS, RPC grants, concurrent transfers, rollback, server-day reset and outbox worker behavior there.
- The current UI remains guest-only; guest balances are local and are not imported.
- Full two-account online transfer and mobile/browser acceptance remain unverified.
