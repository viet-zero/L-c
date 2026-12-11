# Wave 4C handoff to Tab A

## Implemented

- Tarot supports one-card and three-card readings without replacement. The three positions are situation, perspective, and a small next step. The reading can be shared; each card can be saved and favorited.
- Authenticated fortune history and favorites sync through `/api/fortune/journal`. Every write includes the client-captured owner ID, which the server compares with the current session before upsert; a tab that changed from account A to B rejects A's pending payload. Guest history remains local and is not silently imported. Migration `202612110002_fortune_journal.sql` stores only the account's own rows; RLS blocks cross-account reads and writes. Local authenticated data is partitioned by the verified account UUID. Login, logout, focus, and visibility changes reload the active account journal; an account switch clears the in-memory view before loading the next owner. Server values win for duplicate entry IDs, including favorite state; only local-only entries merge. Thus account A's local/cache entries are never uploaded to account B, and an old cache cannot re-favorite an item removed on another device.
- Existing OpenAI integration stays server-side and remains entertainment-only. It uses the Responses API with `store: false`, an eight-second request timeout, one approved card ID, a database shared limiter (8/account/minute, or 8/IP/minute for guests; 200 provider requests/UTC day globally), a small output cap, high-stakes output rejection, and static fallback.
- Existing 64-card received King Wen index, original Vietnamese interpretations, NPC/fish greeting catalog, three synthesized music moods, SFX toggles/levels, phases, map skins, and 14 activity scenes were audited against the current code and automated coverage. No new external media assets were added.

## Verification

- Local config inspection found `OPENAI_API_KEY`, `OPENAI_MODEL`, Supabase URL, service-role key, and public anon key unset; `npm run config:check` accordingly reports provider/environment configuration missing. No live OpenAI request, live database quota check, actual account sync between devices, or provider billing inspection could be performed. The live OpenAI API and Supabase acceptance still requires configured credentials and an approved test account/project.
- `npm run test`: 41/41 pass after the owner/session follow-up. Focused suite: 13/13, including owner mismatch rejection, account-partitioned cache, and server-first unfavorite merge.
- `npm run test:module -- tests/fortune.test.mjs`: mocked tests cover absent provider config, missing database limiter, shared minute quota, client prompt injection, unsafe output, network error, provider quota error, timeout, and daily DB budget.
- `npm run test:db`: 4/4 pass; migration chain and RLS include two local identities proving journal ownership isolation.
- `npm run test:e2e`: 1/1 Edge flow passes, including a three-card spread, share, favorite, all activities, map switching, scenes, and responsive checks.
- `npm run lint`, `npm run typecheck`, and `npm run security:bundle` pass; the bundle scan found no possible secret in client static files. Production build and Edge E2E passed before the two review-only fixes. Per Tab A coordination, the integrated Wave B/C branch will run the final combined build/E2E suite; this follow-up avoids competing for its shared heavy lane.
- Review claims are scoped to code and local tests. OpenAI project spend caps must be configured separately in the OpenAI Platform; app quotas cap request counts but are not a billing hard stop.

## Sources and rights

- The received I Ching names/order are checked against [Chinese Text Project](https://ctext.org/book-of-changes) and [Legge's historical edition](https://svenrus.dk/leggesiching.pdf#page=79). The app's Vietnamese interpretations are original editorial text; Legge prose is not reproduced.
- The transcribed trigram grid credits the [CC BY-SA 4.0 chart](https://iching.recursive.eco/hexagrams.html). Tarot text and SVG art are original LỘC work. Music/SFX are synthesized using Web Audio and local authored note patterns.
- OpenAI Responses API request shape is checked against the [official API reference](https://developers.openai.com/api/reference/resources/responses/methods/create). OpenAI's help guidance distinguishes rate limiting from exhausted credits and enforced organization/project/key spend limits; the app-level request quota cannot replace those spend controls: [usage and spend limits](https://help.openai.com/en/articles/6614457-troubleshooting-api-usage-and-spend-limits).

## Deploy notes

Apply migrations in filename order, including `202612110002_fortune_journal.sql`, after reviewing against the target Supabase project. Keep service-role and OpenAI keys server-only. Use accounts A and B in the same browser to verify A→logout→B isolation, then verify A history/favorites on a second device. Send one low-cost Responses request and inspect the project's Usage/Costs page and enforced hard spend control before enabling production AI.
