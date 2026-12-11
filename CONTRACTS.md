# CONTRACTS — Wave 2 online staging

Source nền: `98cb944` và bản test chưa commit đã bảo toàn ở `7d99666`. Branch làm việc: `loc/wave2-online`; các worktree khác không bị reset/merge tự động. `docs/SETUP_STAGING_VI.md` là hướng dẫn vận hành hiện hành. Môi trường được phép là development/staging; Supabase staging được phép: `btglolctzfhcuaaqugfj`; Vercel `viet-zero/loc-staging` đã kết nối. Xem trạng thái thật tại `docs/SUPABASE_LIVE_HANDOFF.md`: Supabase đã link,8 migration đã áp và4 bài external PASS.

## Shell, registry và hoạt động

14 ID giữ nguyên: letters, market, lion, lantern, tree, fishing, fortune, luck, incense, bau, lim, choi, pet, treasure. `src/contracts/loc.ts`, `activities.ts`, `festival/content.ts`, `world.ts`, `scenes.ts` là source registry. Hai skin island/lakeside có 14 hotspot chuẩn hóa; UI/manifest dùng cùng geometry. `Festival → WorldMap → LocationScene → Activity` là luồng runtime. Bản đồ/Phaser, fortune/fishing/ritual/pet và atlas đã được nối vào UI.

Guest progress `loc-progress-v2` có runtime validation, giữ khóa v1. Không ghi tiến độ account vào key guest. Khi vào account mới, chỉ lấy tiến độ riêng từ server, nhập guest một lần theo guest ID và owner, không union dữ liệu của account trước. Khi logout khôi phục guest save. Response đồng bộ trễ bị bỏ qua nếu phiên account đã đổi. Guest Xu/giftDate không nhập vào online wallet.

Market lì xì khi guest dùng local progress; khi authenticated gọi `/api/wallet/daily` và chỉ báo thành công sau response server, cập nhật online balance. Trò chơi client không cấp Xu chuyển nhượng từ kết quả tự khai. `/api/rewards/claim` và alias `/api/activity/finish` trả UNAVAILABLE cho tới khi có verifier server; migration004 tiếp tục cấm authenticated tự gọi RPC claim. Daily envelope vẫn hoạt động qua transaction server.

## Auth và cấu hình

`src/lib/runtime-config.ts` kiểm tra URL HTTPS (trừ local development), reject placeholder và secret/service_role key; chỉ nhận publishable/anon cho app. `APP_ORIGIN` là origin canonical cho CSRF và email callback. Vercel Preview có thể bootstrap từ VERCEL_BRANCH_URL/VERCEL_URL; staging sau đó đặt APP_ORIGIN rõ ràng. Production origin không được suy ra từ Host header.

Access/refresh cookie HttpOnly, SameSite=Lax, Secure trên production runtime/HTTPS staging. Server xác minh user qua Auth `/user`; session gọi loc_open_wallet idempotent trước khi đọc profile để hỗ trợ user tồn tại trước migration, chỉ cấp welcome một lần. Refresh qua provider, giữ refresh cookie khi provider chỉ đang lỗi503, xóa khi phiên không hợp lệ. Email callback chỉ lưu phiên khi có đủ token và redirect no-store/no-referrer. SMTP nằm trong Supabase Auth Settings; `.env.local`/secret settings giữ key, không ghi Git. Không dùng service_role key trong web app. Script operator QA chỉ đọc key qua stdin/memory sau xác nhận riêng; không lưu key quản trị.

API riêng tư: `{error:{code,message,requestId}}`, Cache-Control no-store/private. `apiError` chỉ log event/requestId/code/status, không log exception text, token, cookie hay body. `X-Request-Id` nối response với log. Health `GET /api/health` mặc định báo configured-unverified/guest-only. Query `?probe=provider` chạy hai GET ẩn danh, chỉ trả host và trạng thái Auth/catalog; không trả body provider, key hoặc player data. Anonymous-checks-passed không chứng minh phiên đăng nhập hay ví.

## API consumers

AccountPanel gọi Auth signup/login/logout/session/recovery/password, profile, wallet/transfer/daily/history. Festival gọi progress read/import/sync. CommunityHub gọi friends/inbox/catalog/inventory/profile, transfer, gift, block/report và consent. AdminConsole gọi API admin có kiểm tra `loc_is_admin` phía server; UI không phải authorization boundary. QR chứa ID công khai 8 chữ số, không có secret; camera có fallback nhập ID.

Transfer body `{receiverId: publicId8digits, amount: integer1..2000, idempotencyKey: UUID, message?: string<=140}`. Cùng key/payload trả receipt cũ; payload khác bị từ chối. Ví, shop, quà dùng row locks và ledger trong transaction. History cursor là ledger ID, tối đa50 entries. Hai QA operator-confirmed đã kiểm HTTP thật, đồng thời cùng/khác key, replay/conflict và refund. Email delivery chưa nghiệm thu.

## Schema và quyền

Chạy đúng thứ tự migrations001..005 ngày20261209, rồi `202612100001_shared_ai_limits.sql`, `202612100006_online_hardening.sql`, `202612100007_rpc_security_and_volatility.sql` theo tên tăng dần. Không sửa migration đã phát hành. Migration005 đã hòa giải social/admin theo schema003; không còn bản social003 xung đột trong migrations.

006 thêm whitelist public profile, chỉ xuất wishes có visibility=public cho người khác; friend-only được thực thi. Admin audit/content tham chiếu profile nên có thể thu hồi membership mà giữ audit. Write/publish admin khóa theo content key để tuần tự hóa phiên bản; trường bắt buộc được kiểm tra cả khi thiếu/null. Mua vật phẩm giá0 không tạo bút toán0 vi phạm ledger. Mọi loc table bật RLS; client không có quyền update ví hoặc tự nâng admin.

Source chưa có upload Storage; không tự tạo bucket public hoặc cấp quyền rộng. Private buckets/policies phải là migration riêng khi có consumer.

## Offline và release

SWv6 chỉ precache hai map/PWA icons, cache cảnh sau lần tải đầu. SW chỉ cache shell anonymous và static/assets công khai. API/Auth, Authorization request, response private/no-store không được cache. Community/admin/home là network-only. App root hiện là guest shell; nếu sau này SSR dữ liệu private phải tiếp tục giữ no-store.

`vercel.json` dùng predeploy guard: chỉ Preview staging, chặn VERCEL_ENV=production. CI verify không có deployment job/secrets. Production chỉ được thiết kế lại gate sau nghiệm thu và chấp thuận riêng. Rollback app không reset DB; sửa schema bằng migration mới.

007 thu hồi EXEC trên4 trigger khỏi PUBLIC/anon/authenticated, giữ trigger binding; loc_merge_progress STABLE phù hợp JSON helpers. Schema đã áp không sửa lại. Staging Auth config chỉ push4 thuộc tính được review ở deploy/staging, không push config local lên cloud. SMTP template bị provider entitlement chặn đến khi có Custom SMTP.

## Wave4A integration boundary

Baseline a21c206 được checkpoint trước tích hợp. Journal API mới thuộc Tab C dùng ownerId bắt buộc trong POST và khớp session server, RLS theo player_id, guest/account localStorage riêng. Không nhập lịch sử guest ngầm vào tài khoản. Server row ưu tiên khi merge ID trùng/favorite; request trễ từ A khi cookie chuyển B bị403 trước upsert.

Tab B reward verifier chỉ được kích hoạt sau review migration202612110001 và kiểm HTTP staging; không coi declaration skill-xu là bằng chứng đã trả thưởng thật. Mọi success và balance phải theo receipt server, kết quả trễ phải scope theo account/session. Biến SMTP thuộc Supabase Auth; cấu hình Brevo do user thực hiện, giữ confirmation/security hiện hành. Admin email chỉ ở local ignored settings; chưa tồn tại Auth account thì không grant.

Backup recovery proof hiện là PostgreSQL native cô lập, không phải chứng minh restore toàn bộ dịch vụ Supabase. Xem HANDOFF.md và docs/WAVE4A_OPERATIONS.md.
