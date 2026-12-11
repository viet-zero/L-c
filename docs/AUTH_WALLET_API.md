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
| `POST /api/activity/begin` | `{ activityId }`; tạo phiên 10 phút gắn với tài khoản, chỉ áp dụng cho market, lion, fishing, lim, choi và treasure. Phiên đã hoàn thành nhưng mất phản hồi được khôi phục trong 24 giờ. |
| `POST /api/activity/action` | `{ activityId, nonce, eventKey, action }`; gửi từng thao tác, không gửi điểm/số Xu/user ID. Server kiểm tra chuỗi đáp án, quyền sở hữu, thời hạn, timing riêng của câu cá và idempotency. |
| `POST /api/activity/finish` hoặc `/api/rewards/claim` | `{ activityId, nonce }`; chỉ đổi phiên đã hoàn tất. Cộng 5 Xu, sổ cái và vật phẩm kỷ niệm không chuyển nhượng trong cùng transaction. Cùng phiên gửi lại nhận biên nhận hiện tại, không trả thêm. |
| `GET /api/inventory`, `GET /api/shop/catalog`, `POST /api/shop/purchase` | Xem kho/catalog và mua `{ itemId, quantity, idempotencyKey }`. |
| `POST /api/gifts/items` | Tặng vật phẩm theo ID với `{ receiverId, itemId, quantity, idempotencyKey }`. |
| `/api/friends`, `/api/friends/accept`, `/api/social/*` | Yêu cầu/kết bạn, chặn, báo cáo, hồ sơ công khai và hộp thông báo; xem route handlers để biết body từng hành động. |

Xu chỉ có giá trị trong ứng dụng, không quy đổi tiền và không tham gia cá cược. RPC cơ sở dữ liệu là nguồn sự thật: chuyển xu, mua, gửi vật phẩm, lì xì và nhận thưởng hoạt động đều khóa ví, ghi sổ giao dịch và kiểm tra idempotency trong transaction. Cùng khóa/cùng phiên trả biên nhận cũ; dùng khóa với payload khác bị từ chối. Nếu client mất mạng sau POST, giữ nguyên khóa và gửi lại; đọc số dư/sổ giao dịch để xác nhận trước khi tạo thao tác mới. UI khách có thể chơi offline nhưng ví khách không được nhập vào tài khoản; khi mạng mất, tiến độ giải trí vẫn chạy nhưng không tự cộng Xu online.

## Ví dụ session thưởng

Các request cần session đăng nhập HttpOnly và `Origin` cùng nguồn; không gửi user ID, điểm hoặc số Xu. Server nhận diện người chơi qua session. Từng bước dùng UUID v4; nếu mất response, gửi lại cùng event key và đúng action.

```http
POST /api/activity/begin
Content-Type: application/json

{"activityId":"market"}
```

```json
{"nonce":"<session-uuid>","expiresAt":"<server-timestamp>"}
```

Mỗi request POST có header `Origin: https://<app-host>` do trình duyệt gửi; không tự gửi `userId`, điểm hoặc số Xu. Ví dụ gói bánh đầy đủ:

```http
POST /api/activity/action
Content-Type: application/json

{"activityId":"market","nonce":"<session-uuid>","eventKey":"<event-uuid>","action":"leaves"}
```

```json
{"accepted":true,"completed":false,"step":1,"waitMs":0}
```

Gửi tiếp chuỗi `rice`, `filling`, `fold`, `tie`. Khi server trả `completed: true`, chốt phiên:

```http
POST /api/activity/finish
Content-Type: application/json

{"activityId":"market","nonce":"<session-uuid>"}
```

```json
{"balance":125,"reward":5,"itemId":"reward-banh-chung","replayed":false}
```

`125` chỉ minh họa định dạng biên nhận; server trả số dư thật của tài khoản hiện tại.

Gửi claim lại cùng activity và nonce để khôi phục response; `replayed: true` xác nhận không trả thêm lần nữa. Câu cá dùng `cast`, sau đó server chọn khoảng chờ 2–4 giây và trả `waitMs`; action `reel` chỉ hợp lệ sau thời gian này và trước khi hết cửa sổ 8 giây. `accepted: false` là action sai thứ tự hoặc phao chưa đến, không phải biên nhận thưởng.

Lỗi HTTP có dạng `{ "error": { "code", "message", "requestId" } }`. Các mã chính: `AUTH_REQUIRED` (401), `FORBIDDEN` (409 cho phiên sai/chưa hoàn tất), `INVALID_INPUT` (400/409), `IDEMPOTENCY_CONFLICT` (409), `DAILY_LIMIT` (429), `RATE_LIMITED` (429), `UNAVAILABLE` (503), `INTERNAL` (500). Action sai luật có thể trả HTTP 200 với `accepted:false`; khi đó không có thưởng. Sau lỗi mạng không tự dựng biên nhận; dùng lại cùng event key/action hoặc nonce để khôi phục phiên.

## Quyền và giới hạn xác minh

RLS bật cho hồ sơ, tiến độ, yêu cầu/kết bạn, inventory, catalog và bảng kinh tế; bảng riêng tư không cấp truy cập trực tiếp từ anon/authenticated. Các RPC `SECURITY DEFINER` giới hạn `search_path` và quyền `EXECUTE`; public profile chỉ trả trường đã cho phép. Bảng wallet/ledger và thay đổi quyền admin được bảo vệ theo migration.

Phân loại 14 hoạt động nằm trong `src/contracts/activities.ts`: năm trò kỹ năng (gói bánh, nhớ nhịp lân, câu cá canh phao, Hội Lim, Bài Chòi) và nhiệm vụ tìm bảo vật có thưởng online; xin chữ/thả đèn/điều ước/chăm Bé Mùi là sưu tập; hành trình là dấu nhiệm vụ; xin quẻ/cây tài lộc/nghi lễ/Bầu Cua là giải trí, không phát Xu chuyển nhượng. Phiên thưởng chỉ được cấp cho sáu trò có luật server. Mỗi trò trả 5 Xu, tối đa một lần mỗi trò/ngày Việt Nam; tổng hạn mức là 100 Xu/ngày (trần thực tế hiện tại 30). Server kiểm tra chuỗi hành động, timing câu cá, session 10 phút, tối đa 12 phiên/phút và 40 event/phiên. Ví/ledger/inventory ghi nguyên tử; vật phẩm kỷ niệm không chuyển nhượng chỉ được cấp một lần cho mỗi trò trên tài khoản. Bầu Cua không vào API thưởng.

Kiểm tra chuỗi và giới hạn giảm replay/sửa kết quả phía client, nhưng trò chơi web có thể được tự động hóa; không tuyên bố chứng minh người dùng là con người. Cần theo dõi bất thường trước khi tăng hạn mức.

## Kiểm thử và blocker nghiệm thu online

`npm run typecheck`, `npm test`, `npm run test:db`, và `node --test tests/auth-economy.test.mjs` chạy offline. Bài `tests/gameplay-rewards.test.mjs` xác minh sáu chuỗi hợp lệ, từ chối kết quả tự khai và tài khoản khác, session chưa hoàn tất, replay, nhận đồng thời, RLS, sổ cái và vật phẩm. PostgreSQL in-memory không thay cho kiểm thử Supabase/Auth với hai tài khoản thật.

Chưa có URL/anon key Supabase hoặc SMTP được cấu hình trong môi trường này, vì vậy chưa thể xác nhận email, đăng nhập online, hai tài khoản thật hay đồng bộ trên hai thiết bị. Cần điền hai biến trên, chạy migration ở dự án Supabase đích, rồi chạy quy trình hai thiết bị và kiểm tra mail callback trước khi tuyên bố nghiệm thu online.
