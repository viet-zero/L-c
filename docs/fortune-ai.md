# Quẻ, nội dung và cấu hình AI

The fortune screen separates project-authored content from the received traditional text.

- `khai-xuan-original` and `loc-vui-original` contain project-authored, entertainment-only text. They have no traditional quotation source.
- `iching-64` publishes 64 King Wen ordered hexagrams, with classical Chinese names and original Vietnamese editorial summaries. Names/order are checked against the received text and Legge's historical edition; no translated judgment or line text is quoted.
- `tarot-78` is the original LỘC entertainment edition: 22 Major and 56 Minor Arcana with original Vietnamese prompts and original local SVG art. It is not a reproduction or translation of a commercial deck/guidebook.
- The interpretation endpoint accepts only a published card ID. It retrieves the card server-side; client-supplied prompts and card text are ignored.
- Without both `OPENAI_API_KEY` and `OPENAI_MODEL`, the endpoint returns `AI_UNAVAILABLE` plus the card's static interpretation. The UI displays that fallback.

Set `OPENAI_API_KEY`, `OPENAI_MODEL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_URL` (or the public Supabase URL) in the server environment only. `AI_RATE_LIMIT_HMAC_KEY` is recommended; when unset, the service-role key supplies the HMAC key. Never use `NEXT_PUBLIC_` for either secret. Apply migration `202612100001_shared_ai_limits.sql` before enabling AI. The API uses OpenAI Responses with `store: false`, an 8-second timeout, a fixed prompt assembled from server-side card data, and `max_output_tokens: 180`. It sends only the chosen card's ID, title, category, interpretation and action, never profile data or user wishes. Successful interpretations are cached per process for 15 minutes (up to 256 cards). Provider calls require the shared Supabase RPC limiter: 8 calls per verified account/minute (or IP/minute for guests/invalid sessions) and 200 calls total per UTC day across all instances. Atomic SQL upserts enforce those caps across servers. If the shared limiter is missing or unavailable, AI fails closed to the static interpretation.

AI output is capped, checked for a short list of high-stakes claims, and rejected to the static fallback on timeout, provider errors, empty output, or a flagged claim. The guest IP bucket trusts only an x-real-ip value overwritten by a trusted deployment ingress; without it, all guests share a conservative bucket. This filter is defense in depth, not a substitute for editorial review. The UI always labels the experience as entertainment and does not make health, financial, disaster, or fate predictions.

The SQL limiter only accepts a server service-role call; its table is inaccessible to user roles under RLS. Keep the service-role key server-only. The shared cap is a usage control, not a provider billing limit; also set a hard spending cap in the provider console.
