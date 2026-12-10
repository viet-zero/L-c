# Wave 2 — ma trận 18 mục nghiệm thu

Branch `loc/wave2-online`. Chưa có project Supabase/Vercel loc-staging được tạo/kết nối. Không có nghiệm thu production trong lượt này.

| # | Yêu cầu | Trạng thái | Bằng chứng / bước còn lại |
|---|---|---|---|
|1|Git/worktree/branch|Đã audit và bảo toàn|Root98cb944; checkpoint7d99666; worktree độc lập|
|2|Docs theo source|Đã cập nhật|CONTRACTS,OWNERSHIP,GAP_MATRIX,roadmap và guide|
|3|Biến môi trường|Đã audit tên và validator|.env.example + ENVIRONMENT.md; chưa có giá trị dịch vụ|
|4|Dev/staging/production|Đã chuẩn bị file|supabase/config.toml,environments.json; prod disabled; cloud chưa tạo|
|5|Migration/RLS/RPC/trigger|Đạt cục bộ|4 bài PostgreSQL nhúng, chuỗi001..006; ops/audit.sql|
|6|Apply môi trường được phép|Đã apply DB nhúng dùng một lần; cloud BLOCKED|Không tự link/reset database; cần ref loc-staging và kết nối|
|7|Auth kết nối UI|Có source; sửa callback/session|Chờ Auth thật; unit/fixture không thay thế dịch vụ|
|8|SMTP/email/recovery|Template và hướng dẫn sẵn|Chờ SMTP provider/domain và cấu hình dashboard|
|9|Signup/login/logout/session|Có API/UI, kiểm tra mã cục bộ|Chưa gửi/nhận mail, đăng nhập provider thật|
|10|Guest→account sync|Sửa isolation, không import Xu|DB và browser fixture A/B; cần hai account thật|
|11|Ví/transfer/daily/QR/history|Có UI/API/RPC|SQL+QR+UI fixture; cần100xu,refresh,hai thiết bị,QR thật|
|12|Bạn bè/quà/shop/inventory|Có source tích hợp|DB tests; harness staging chuẩn bị, chưa chạy thật|
|13|Admin|Có operator script và test thu hồi|Chưa có UUID/email được xác minh; chưa cấp admin thật|
|14|Concurrency/idempotency/fraud|SQL row locks,guard thưởng và test local|PGlite một kết nối không chứng minh concurrency cloud; real harness skip|
|15|SW/private cache|Đã siết cache và test|API/Auth/private/no-store không cache; cần kiểm tra headers trên hosting|
|16|HTTPS staging|Đã chuẩn bị Preview config|Chưa có Vercel account/project/link được kết nối|
|17|Logs/runtime/rollback|Log tối thiểu,requestId,bundle scan,rollback guide|Chưa xem Functions/Auth logs thật; backup rehearsal chưa chạy|
|18|Hướng dẫn cấu hình/phát hành|Đã viết|SETUP_STAGING_VI,ENVIRONMENT,OPERATIONS; production chưa cho phép|

## Bài nghiệm thu dịch vụ thật

`npm run test:online` chỉ chạy khi đủ LOC_TEST_* và chốt LOC_ALLOW_TEST_MUTATIONS bằng project ref. Hai account test riêng; bài này chuyển và hoàn101xu, nhận daily, nhập guest, mua/tặng vật phẩm, kết bạn và kiểm tra API admin bị từ chối. Nó giữ audit/lịch sử và có thể thay đổi kho/quan hệ test; không dùng account có dữ liệu cần giữ nguyên. Test B phải không phải admin. Không tự tạo hoặc xóa user/database.

Bài hiện SKIP do thiếu cấu hình, không phải PASS online. Signup/email/recovery, camera QR, account admin được phép và thiết bị thật phải được ghi riêng sau khi có dịch vụ. Chỉ đánh dấu nghiệm thu online khi có URL/ref/commit, kết quả từng bước và bằng chứng đã bỏ secret.
