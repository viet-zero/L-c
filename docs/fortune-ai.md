# Fortune content and AI setup

The fortune screen separates project-authored content from traditional decks.

- `khai-xuan-original` and `loc-vui-original` contain project-authored, entertainment-only text. They have no traditional quotation source.
- `iching-64` and `tarot-78` remain drafts. Their placeholder entries cannot be interpreted by the AI route or presented as verified traditional readings.
- The interpretation endpoint accepts only a published card ID. It retrieves the card server-side; client-supplied prompts and card text are ignored.
- Without both `OPENAI_API_KEY` and `OPENAI_MODEL`, the endpoint returns `AI_UNAVAILABLE` plus the card's static interpretation. The UI displays that fallback.

Set `OPENAI_API_KEY` and `OPENAI_MODEL` in the server environment only. Never use a `NEXT_PUBLIC_` variable for the key. The route uses the OpenAI Responses API with `store: false`, a fixed prompt assembled from approved card data, and `max_output_tokens: 180`. It caches successful interpretations in memory for 15 minutes (up to 256 entries), limits each client IP to 8 provider calls per minute, and limits the current server process to 200 provider calls per UTC day. Those in-memory limits reset on process restart and are per instance; production deployments need a shared limiter/budget to enforce a global cap.

AI output is capped, checked for a short list of high-stakes claims, and rejected to the static fallback on timeout, provider errors, empty output, or a flagged claim. This filter is a defense in depth, not a substitute for editorial review. The UI always labels the experience as entertainment and does not make health, financial, disaster, or fate predictions.

Before marking a traditional deck as published, add a reviewed source and usage-rights record to the data, populate the complete verified card set, and add completeness and content review tests.
