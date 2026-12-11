# Wave 4B handoff — server-authoritative gameplay rewards

## Checkout and revision

- Branch: `codex/wave4b-gameplay-rewards`
- Worktree: `C:\Users\MyLaptop\.codex\worktrees\wave4b\app_tet`
- Base: `a21c206b331422a53c28b42f20ad5d59ea77d9b9` (`loc/wave2-online`)
- Implementation commit: recorded after commit (see the handoff revision below).
- No cloud migration was applied and no deployment/Auth/SMTP configuration was changed.

## Gameplay and reward policy

All 14 activities remain available. The activity registry classifies them as five skill games, one treasure quest, four collectible activities, and four leisure activities. Six activities have online Xu rewards: `market`, `lion`, `fishing`, `lim`, `choi`, and `treasure`. Each pays a fixed 5 Xu after its server-checked sequence. The limit is one reward per activity per Vietnam calendar day and 100 Xu per day; the current six eligible games cap actual gameplay rewards at 30 Xu/day. Bầu Cua and all other random/leisure activities cannot award transferable Xu. Guest/offline play remains local and never creates an unverified online balance.

Sessions expire after 10 minutes; a completed, unclaimed session can be recovered for 24 hours. The account may open at most 12 sessions per minute, and each session accepts at most 40 events. Fishing readiness and its 2–4 second wait plus 8 second catch window are server-generated. Claim locks the wallet and session, then records the reward, ledger, inventory item, and audit event in one database transaction. Same-session retries replay the receipt; duplicate or conflicting event keys do not add rewards. Sessions and actions are bound to `auth.uid()`; the client does not submit score, reward amount, or user ID.

## API contract

All POSTs require the authenticated HttpOnly session and same-origin `Origin`; private responses use `Cache-Control: no-store, private`.

1. `POST /api/activity/begin` — `{"activityId":"market"}` returns `{ "nonce": "<server UUID>", "expiresAt": "<timestamp>" }`.
2. `POST /api/activity/action` — send one action at a time as `{ "activityId":"market", "nonce":"<nonce>", "eventKey":"<UUID>", "action":"leaves" }`. Continue with `rice`, `filling`, `fold`, `tie`, each using a fresh event key. A response has `{ "accepted":true, "completed":false, "step":1, "waitMs":0 }`; the final accepted action sets `completed:true`. Retry an uncertain action with its original event key and identical action.
3. `POST /api/activity/finish` (alias: `/api/rewards/claim`) — `{"activityId":"market","nonce":"<nonce>"}` returns `{ "balance": 125, "reward": 5, "itemId":"reward-banh-chung", "replayed":false }`. The balance is server-calculated; the number shown is only an example. Retrying the same claim returns `replayed:true` and does not credit twice.

For fishing, submit `cast`; wait the `waitMs` chosen by the server; then submit `reel` within the returned window. `accepted:false` is an action-level rejection (wrong order or too early), not a reward receipt.

Errors use `{ "error": { "code", "message", "requestId" } }`: `AUTH_REQUIRED` (401), `FORBIDDEN` (409 for invalid/foreign/incomplete sessions), `INVALID_INPUT` (400/409), `IDEMPOTENCY_CONFLICT` (409), `DAILY_LIMIT` (429), `RATE_LIMITED` (429), `UNAVAILABLE` (503), or `INTERNAL` (500). After an uncertain network result, reuse the same action key or claim nonce; do not synthesize a receipt.

## Changed files

- API: `src/app/api/activity/action/route.ts`; `src/app/api/rewards/start/route.ts`; `src/app/api/rewards/claim/route.ts`.
- Database: `supabase/migrations/202612110001_gameplay_reward_verifier.sql`.
- Gameplay and identity scoping: `src/festival/useServerReward.ts`; `src/festival/Activity.tsx`; `src/festival/Festival.tsx`; `src/festival/LocationScene.tsx`; `src/festival/fishing/FishingActivity.tsx`; `src/app/living-world.css`.
- Contracts and error mapping: `src/contracts/activities.ts`; `src/contracts/loc.ts`; `src/lib/supabase.ts`.
- Tests and runner: `tests/gameplay-rewards.test.mjs`; `tests/auth-economy.test.mjs`; `tests/contracts.test.mjs`; `tests/online-hardening.test.mjs`; `scripts/loc-run.mjs`.
- Docs: `docs/AUTH_WALLET_API.md`; this handoff.

Wave 4C owns `supabase/migrations/202612110002_fortune_journal.sql` in commit `01632df` and this Wave 4B branch deliberately does not duplicate it. The merged `tests/auth-economy.test.mjs` retains its journal owner-isolation assertions and `tests/gameplay-rewards.test.mjs` applies the C migration during the full-chain SQL run. The five-suite `npm run test:db` PASS was run with a temporary local copy sourced byte-for-byte from `01632df`; in this base-only checkout those journal assertions require the C integration commit to be present. The activity component scopes sessions to the authenticated profile and discards in-flight results after account switch/unmount; the parent only applies a balance receipt if that same account still owns the screen.

## Verification

- `npm run typecheck` — PASS.
- `npm run lint` — PASS.
- `npm test` — PASS, 38 tests.
- `npm run test:db` — PASS, all 5 SQL suites, including migration chain/journal RLS and reward verifier cases for six legal sequences, forged actions, incomplete/foreign sessions, event replay/conflict, concurrent claim, wallet/inventory once, and daily cooldown.
- `npm run build` — PASS (Next.js production build). Static generation logs one pre-existing `INTERNAL` API diagnostic without failing the build.
- `npm run test:e2e` — PASS earlier on the same implementation before the final identity guard; Edge production guest flow covered all 14 activities and offline/reload behavior. The new guard was typechecked, linted, and production-built afterward.
- Supabase integration with two real accounts/devices — NOT RUN: no `SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_ANON_KEY`, or `NEXT_PUBLIC_SUPABASE_ANON_KEY` is configured in this checkout, and this branch has not been applied to a cloud database. In-memory PostgreSQL checks are not evidence of online acceptance.

## Integration note / blocker

`tests/online-staging.test.mjs:86` still expects `/api/rewards/claim` to return 503. The endpoint now requires a real authenticated, completed server session and returns a secure claim result; update that staging expectation and run the real-account staging suite after configuring Supabase and applying migrations. No fabricated online test result is reported.
