# Vận hành và rollback staging

## Trước ghi database

Xác nhận project ref và tên loc-staging trong dashboard, đọc migration list/checksum, chạy dry-run và review diff. Không dùng db reset hoặc sửa migration đã apply. `supabase/operations/audit.sql` chỉ đọc catalog và quyền. Migration006 là bổ sung cho001..005, không reset dữ liệu.

## Admin

Thực thi `supabase/operations/admin.sql` bằng operator sau khi kiểm tra UUID/email xác nhận thuộc người được chỉ định. Không lấy public ID8 số làm Auth UUID. Không grant qua request client. Kiểm tra người bình thường bị403, admin có quyền chỉ trên API được kiểm tra server, thu hồi membership có hiệu lực và vẫn giữ audit. Chưa có identity được chỉ định nên lượt này không grant ai trên dịch vụ thật.

## Logs

Đối chiếu X-Request-Id với event api.error. Log chỉ chứa code/status/requestId; không log body,password,Authorization,cookie,SMTP hoặc query callback chứa token_hash. Trong Vercel Functions và Supabase Auth/DB logs, kiểm tra lỗi schema/RLS,expired session,rate limits và email delivery bằng account test. Không copy log thô có credential vào chat.

## Offline

SW cache anonymous shell/static; API/Auth,community/admin/home dùng network. Logout phục hồi guest save, không ghi account progress vào guest storage. Dùng DevTools Application/Cache Storage để kiểm tra không có response /api/* hay /auth/*; không lưu HAR có cookie/token vào Git.

## Rollback

Rollback app bằng deployment Preview trước trên Vercel và xác nhận APP_ORIGIN/redirect allowlist vẫn đúng. Giữ database và audit. Không rollback schema bằng drop/reset; dùng migration sửa tiếp. Trước production phải rehearsal backup/restore trên môi trường tách riêng. Project production hiện chưa tạo và predeploy từ chối production deployment.

## Kiểm tra sau deploy Preview

Mở /api/health (configured-unverified chưa phải nghiệm thu kết nối), signup/confirm/recovery,login/logout/refresh,guest import,wallet/daily/history,100xu hai account,retry đồng thời,shop/gift/friends,admin deny và privacy. Ghi commit/ref/origin cùng kết quả đã bỏ secret. Dùng WAVE2_ACCEPTANCE.md làm checklist; chỉ thay trạng thái BLOCKED sau khi thực hiện thật.
