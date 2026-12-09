# Wave 1: tài khoản, ví và kinh tế trực tuyến

## Cấu hình Supabase

Tạo dự án Supabase, đặt `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` theo `.env.example`, rồi khởi động lại Next.js. Ứng dụng gọi Supabase Auth và PostgREST bằng khóa public/anon; khóa `service_role` không được dùng trong trình duyệt hay cấu hình này.

Áp dụng migration theo thứ tự `202612090001_loc_foundation.sql` đến `202612090005_social_shop_admin.sql` bằng Supabase CLI (`supabase db push`) hoặc SQL editor. Trong Auth URL Configuration, cho phép callback `https://<app-host>/auth/callback`. Email xác nhận và khôi phục phải trỏ về callback ứng dụng, giữ nguyên `token_hash` và `type` trong query string, ví dụ `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery`. Cấu hình SMTP thật trước khi phát hành email.

## API

API cùng nguồn, JSON UTF-8; endpoint riêng tư trả `Cache-Control: no-store, private`. POST yêu cầu header `Origin` cùng nguồn. Auth access/refresh token nằm trong cookie HttpOnly, Secure ở production, SameSite=Lax. Lỗi có dạng `{ error: { code, message, requestId } }`.

| Method và đường dẫn | Mục đích / dữ liệu chính |
| --- | --- |
| `POST /api/auth/signup` | `{ email, password, displayName }`; báo `needsEmailConfirmation` nếu cần xác nhận email. |
| `POST /api/auth/login` | `{ email, password }`; cookie phiên được lưu ở máy chủ. |
| `GET /api/auth/session`, `POST /api/auth/logout` | Trạng thái tài khoản/hồ sơ/số dư; kết thúc phiên. |
| `POST /api/auth/recovery`, `POST /api/auth/password` | Gửi email khôi phục; đổi mật khẩu sau khi callback xác thực. |
| `GET/PATCH /api/profile` | Đọc/cập nhật tên và avatar của chính người chơi. |
| `GET/POST /api/progress` | Đọc và đồng bộ tiến độ; POST `{ progress }`. Xu do client khai báo bị bỏ qua. |
| `POST /api/progress/import` | `{ guestId, progress }`; UUID khách chỉ được nhập một lần, không nhập số dư hoặc lì xì. |
| `GET /api/wallet`, `GET /api/wallet/history` | Số dư máy chủ và sổ giao dịch của tài khoản. |
| `POST /api/wallet/daily` | Nhận lì xì một lần mỗi ngày Việt Nam; replay trả lại trạng thái/số dư mà không cộng lần hai. |
| `GET /api/players/lookup?id=########` | Tìm ID công khai; tối đa 30 lần trong mỗi cửa sổ 5 phút/tài khoản. |
| `POST /api/wallet/transfer` | `{ receiverId, amount, idempotencyKey, message? }`; số tiền 1–2000, khóa UUID. |
| `POST /api/rewards/start`, `POST /api/rewards/claim` | Bắt đầu hoạt động và đổi nonce máy chủ trong thời hạn; thưởng do SQL quy định, giới hạn 100 Xu/ngày. |
| `GET /api/inventory`, `GET /api/shop/catalog`, `POST /api/shop/purchase` | Xem kho/catalog và mua `{ itemId, quantity, idempotencyKey }`. |
| `POST /api/gifts/items` | Tặng vật phẩm theo ID với `{ receiverId, itemId, quantity, idempotencyKey }`. |
| `/api/friends`, `/api/friends/accept`, `/api/social/*` | Yêu cầu/kết bạn, chặn, báo cáo, hồ sơ công khai và hộp thông báo; xem route handlers để biết body từng hành động. |

Xu chỉ có giá trị trong ứng dụng, không quy đổi tiền và không tham gia cá cược. RPC cơ sở dữ liệu là nguồn sự thật: chuyển xu, mua, gửi vật phẩm và nhận lì xì khóa ví hàng, ghi sổ giao dịch và kiểm tra idempotency trong transaction. Cùng khóa cùng payload trả kết quả trước; dùng lại khóa với payload khác bị từ chối. Nếu client mất mạng sau POST, giữ nguyên khóa và gửi lại; đọc số dư/sổ giao dịch để xác nhận trước khi tạo thao tác mới. UI guest có thể chơi offline nhưng dữ liệu ví local không được chuyển thành Xu trực tuyến.

## Quyền và giới hạn xác minh

RLS bật cho hồ sơ, tiến độ, yêu cầu/kết bạn, inventory, catalog và bảng kinh tế; bảng riêng tư không cấp truy cập trực tiếp từ anon/authenticated. Các RPC `SECURITY DEFINER` giới hạn `search_path` và quyền `EXECUTE`; public profile chỉ trả trường đã cho phép. Bảng wallet/ledger và thay đổi quyền admin được bảo vệ theo migration.

Server cấp nonce ngắn hạn, gắn với người chơi/hoạt động, giới hạn mỗi lần thưởng và tổng 100 Xu/ngày. Vì game hiện chạy ở client, backend không thể chứng minh thao tác vật lý của người chơi chỉ từ request web; giới hạn này giảm tác động khai gian nhưng không thay anti-cheat từ telemetry/trạng thái game do server mô phỏng. Không mở tăng hạn mức trước khi có xác minh gameplay phía máy chủ.

## Kiểm thử và blocker nghiệm thu online

`npm run typecheck`, `npm test`, `npm run test:db`, và `node --test tests/auth-economy.test.mjs` chạy offline. Kiểm thử PostgreSQL in-memory bao phủ RLS, chuyển đồng thời, replay, không đủ số dư, tiến độ không nhận Xu giả, guest import đơn lần, thưởng/lì xì, mua và gửi vật phẩm. Đây không phải kiểm thử Supabase/Auth với hai tài khoản thật.

Chưa có URL/anon key Supabase hoặc SMTP được cấu hình trong môi trường này, vì vậy chưa thể xác nhận email, đăng nhập online, hai tài khoản thật hay đồng bộ trên hai thiết bị. Cần điền hai biến trên, chạy migration ở dự án Supabase đích, rồi chạy quy trình hai thiết bị và kiểm tra mail callback trước khi tuyên bố nghiệm thu online.
