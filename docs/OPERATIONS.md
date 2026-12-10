# Vận hành và rollback staging

## Trước ghi database

Xác nhận project ref và tên loc-staging trong dashboard, đọc migration list/checksum, chạy dry-run và review diff. Không dùng db reset hoặc sửa migration đã apply. `supabase/operations/audit.sql` chỉ đọc catalog và quyền. Chuỗi hiện có001..005, AI202612100001, rồi006; không reset dữ liệu. CLI3 mặc định local: luôn chỉ rõ --remote=btglolctzfhcuaaqugfj và --skip-vault khi push staging. Catalog audit mới ở supabase/audit/catalog.sql.

## Admin

Thực thi `supabase/operations/admin.sql` bằng operator sau khi kiểm tra UUID/email xác nhận thuộc người được chỉ định. Không lấy public ID8 số làm Auth UUID. Không grant qua request client. Kiểm tra người bình thường bị403, admin có quyền chỉ trên API được kiểm tra server, thu hồi membership có hiệu lực và vẫn giữ audit. Chưa có identity được chỉ định nên lượt này không grant ai trên dịch vụ thật.

## Logs

Đối chiếu X-Request-Id với event api.error. Log chỉ chứa code/status/requestId; không log body,password,Authorization,cookie,SMTP hoặc query callback chứa token_hash. Trong Vercel Functions và Supabase Auth/DB logs, kiểm tra lỗi schema/RLS,expired session,rate limits và email delivery bằng account test. Không copy log thô có credential vào chat.

## Offline

SW cache anonymous shell/static; API/Auth,community/admin/home dùng network. Logout phục hồi guest save, không ghi account progress vào guest storage. Dùng DevTools Application/Cache Storage để kiểm tra không có response /api/* hay /auth/*; không lưu HAR có cookie/token vào Git.

## Rollback

Rollback app bằng deployment Preview trước trên Vercel và xác nhận APP_ORIGIN/redirect allowlist vẫn đúng. Giữ database và audit. Không rollback schema bằng drop/reset; dùng migration sửa tiếp. Trước production phải rehearsal backup/restore trên môi trường tách riêng. Project production hiện chưa tạo và predeploy từ chối production deployment.

## Preview được bảo vệ

URL nhánh hiện tại yêu cầu Vercel Authentication. Đừng coi HTTP200 sau redirect đến trang đăng nhập Vercel là app đã đáp ứng. Kiểm tra không theo redirect và content-type JSON. Test runner nhận LOC_TEST_PROTECTION_BYPASS tùy chọn qua file env bị Git bỏ qua. Chỉ tạo bypass cho lượt test cần thiết, thu hồi đúng secret đã tạo sau đó; không tắt bảo vệ chung. CLI vercel curl có thể tự tạo bypass tồn tại đến khi bị thu hồi; luôn kiểm tra lại metadata và dọn quyền này.

## Kiểm tra sau deploy Preview

Mở /api/health (configured-unverified chưa phải nghiệm thu kết nối), signup/confirm/recovery,login/logout/refresh,guest import,wallet/daily/history,100xu hai account,retry đồng thời,shop/gift/friends,admin deny và privacy. Ghi commit/ref/origin cùng kết quả đã bỏ secret. Dùng WAVE2_ACCEPTANCE.md làm checklist; chỉ thay trạng thái BLOCKED sau khi thực hiện thật.

## Mốc đã kiểm thật

8migration đồng bộ; postflight dry-run không pending.007 thu hồi4trigger RPC và sửa volatility; remote lint0issue. Hướng dẫn/ảnh/log mới: SUPABASE_LIVE_HANDOFF.md và evidence/supabase-live. Bypass wrapper try/finally, redacts trước hiển thị. Không dùng -o json cho issues; dùng --output-format json. Admin SQL hiện là psql operator script có variables, không đưa nguyên meta-syntax vào db query. Chưa có identity admin nên không grant.

Preview alias round-trip đã kiểm và khôi phục. Khi cần rollback chỉ nhắm alias `loc-staging-git-loc-wave2-online-viet-zero.vercel.app`, verify project/candidate READY/Preview và restore trong finally. Không dùng lệnh rollback/promote mặc định có thể nhắm production. DB rollback không được thực hiện bởi alias đổi deployment.

Git automation audit: project có createDeployments=disabled và disableRepositoryDispatchEvents=true; đã đổi thành enabled/false theo yêu cầu GitHub auto deployment. Đã thêm guard ở project Build Command để chặn VERCEL_ENV=production ngay cả với nhánh cũ không có guard trong repo. Repo vercel.json vẫn dùng predeploy guard. Sau rollback, alias được đưa tới commit mới nhất và sẽ đối chiếu tự cập nhật ở push kế tiếp. Không đổi main alias hoặc đọc production secret.
