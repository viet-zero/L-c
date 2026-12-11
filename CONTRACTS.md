# CONTRACTS — Wave4A integrated staging, 2026-12-11

Nền `loc/wave2-online@a21c206`; lead `codex/wave4a-integration` nhận B/C/D bằng commit có review. Supabase được phép duy nhất `btglolctzfhcuaaqugfj`, Vercel `viet-zero/loc-staging`, canonical Preview `https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app`. Không production/main khi release gate còn chờ.

## Shell và tiến độ

14 ID cố định: letters,market,lion,lantern,tree,fishing,fortune,luck,incense,bau,lim,choi,pet,treasure. Registry `src/contracts/loc.ts`, `activities.ts`, `festival/content.ts`, `world.ts`, `scenes.ts`; hai skin island/lakeside dùng14hotspot. Runtime `Festival → WorldMap → LocationScene → Activity`, scene key có account scope. Hình ảnh ngày/đêm theo device chỉ để trình bày; phần thưởng theo giờ server.

Guest save `loc-progress-v2` được validation và giữ migration v1. Không ghi tiến độ account vào guest save; đổi account không union dữ liệu cũ; import guest một lần theo owner không nhập Xu/giftDate. Response sync và reward trễ bị bỏ khi account/generation đã đổi. Settings/skin không phải nghiệp vụ ví.

## Auth và môi trường

`runtime-config.ts` nhận Supabase publishable/anon qua canonical server vars hoặc alias NEXT_PUBLIC đã liệt kê trong `.env.example`; reject secret/service_role cho app. New Publishable Key dùng apikey, chỉ user JWT dùng Authorization. `APP_ORIGIN` canonical dùng CSRF và callback; không tin Host header trong production. Vercel APP_ORIGIN branch-scoped loc/wave2-online.

Access/refresh cookie HttpOnly,SameSite=Lax,Secure trên HTTPS; xác minh `/auth/v1/user` phía server, refresh qua provider. Provider503 giữ refresh-cookie, invalid session xóa cookie. Bootstrap `loc_open_wallet` idempotent cho user cũ, welcome chỉ một lần. Callback chỉ lưu session đầy đủ, redirect no-store/no-referrer, không open redirect.

Brevo SMTP do operator nhập trực tiếp ở Supabase; không đưa SMTP/API key vào repo/Vercel/frontend. Giữ email confirmation và các security settings hiện tại. QA operator-confirmed không nghiệm thu delivery. Admin email/password test chỉ ở ignored local settings, không public identity trong docs.

Profile.id và profile.publicId đều là mã công khai8số; journal.ownerId là Auth UUID của account hiện tại. Không dùng public ID thay Auth UUID khi cấp quyền hoặc kiểm RLS.

## API và lỗi

Private response no-store/private. Lỗi `{error:{code,message,requestId}}` có X-Request-Id; log chỉ event/code/status/requestId, không raw body/token/cookie/password. Provider P0001 được chuẩn hóa ngay tại providerFault; không dựa vào việc mapRpcError còn giữ raw SQL message.

Health mặc định configured-unverified; `?probe=provider` chỉ kiểm Auth settings và catalog ẩn danh, không thay login/wallet test. Public profile có consent/privacy filter, không email/Auth UUID của người khác. API admin kiểm requireUser + loc_is_admin ở server; UI không phải authorization boundary.

## Ví, quà và kho

Transfer `{receiverId:publicId8,amount:integer1..2000,idempotencyKey:UUID,message?:<=140}`. Wallet locks/ledger/transaction và idempotency do DB quyết định; cùng key/payload trả receipt, payload khác409. Client không UPDATE wallet/ledger. History cursor theo ledger ID, tối đa50. Daily20 theo server và một lần mỗi ngày.

Catalog shop chỉ enabled=true. Metadata của catalog disabled chỉ đọc được bởi authenticated owner có quantity>0; policy không mở cho anon/người khác và không làm disabled item mua được. `/api/inventory` trả tên/category/tradeable/asset qua FK embed, UI hiển thị tên thay SKU kỹ thuật. Quà kiểm sở hữu,block,tradeable và idempotency.

## Gameplay online

Skill/quest có Xu: market,lion,fishing,lim,choi,treasure; cố định5 Xu mỗi game, một lần/game/ngày Việt Nam, guard tổng100/ngày (6game hiện tạo tối đa30). Bầu Cua/random/leisure không cấp Xu chuyển nhượng. Guest/offline không tự ghi online wallet.

`POST /api/activity/begin {activityId}` → nonce/expiresAt; `action {activityId,nonce,eventKey,action}` → accepted/completed/step/waitMs; `finish` và alias `/api/rewards/claim {activityId,nonce}` → balance/reward/itemId/replayed. Không nhận score/reward amount/user ID đáng tin từ client. Chỉ finish sau server completion; session10phút, completed unclaimed có thể lấy lại24giờ;12sessions/phút,40events/session. Fishing readiness2–4giây, catch window8giây do server.

Đây là xác minh chuỗi hành động/thời gian có giới hạn thưởng; không tuyên bố chứng minh người thật hoặc chống bot tuyệt đối. Claim khóa ví/session và ghi reward/ledger/inventory/audit nguyên tử. Nonce khác account/incomplete/invalid trả FORBIDDEN409; daily cap429; event key/payload conflict409. Concurrent/replay không credit hai lần. Collectible lần đầu/game là nontradeable và không bán; retry không nhân quantity. Hook scope theo owner, bỏ callback sau đổi account/unmount, parent guard số dư theo identity.

## Journal fortune

Tarot1/3lá không trùng trong lượt, share/favorite. GET `/api/fortune/journal` trả ownerId của user hiện tại và tối đa50entry. POST bắt buộc ownerId khớp Auth UUID session; mismatch403 trước upsert. RLS player_id không cho đọc/ghi account khác. Guest cache và từng account cache riêng; không import guest journal ngầm. Merge server-first với ID trùng, kể cả unfavorite; chỉ hợp nhất local-only entries. AI có static fallback, không chạy live provider khi chưa có cấu hình/giới hạn chi phí được phép.

## Admin và DB operations

Operator `supabase/operations/admin.sql` kiểm Auth UUID+email confirmed+profile, action grant/revoke trong transaction, ghi membership audit khi có thay đổi; gọi lặp no-op. actor_id là target profile; details.operatorDbRole mô tả operator. Revoke giữ content/audit; mọi content write/publish/revoke quyền đều kiểm server. Live positive admin chưa được nghiệm thu nếu designated account chưa xác nhận.

11 migration theo filename:5ngày20261209, AI100001,006,007,110001gameplay,110002journal,110003owned catalog metadata. Không sửa SQL đã apply; manifest ghi hash raw/normalized vì original006 có mixed CRLF/LF. Lead prefix kế tiếp202612110004.28 LOC tables RLS,39 function,21 policy,6 trigger sau apply. Các backing tables không có client policy tiếp tục deny-by-default.

Recovery script chỉ đọc business rows nguồn, mã hóa archive và restore vào cluster mới loopback. SQL/rows/catalog/grants proof không thay full Supabase services hoặc off-site DR. Storage hiện0 bucket/0 object; không tự mở bucket. Không down/reset database đang sử dụng. Source và evidence: HANDOFF.md,docs/WAVE4A_OPERATIONS.md,docs/evidence/wave4a.

SWv6 chỉ cache anonymous shell/static/public assets; API/Auth/Authorization/private/no-store và community/admin/home network-only. Production build trong kiểm thử không phải production release; vercel.json và project build guard vẫn chặn deployment production.
