# Ma trận nghiệm thu V3

| Tiêu chí | Vị trí / bằng chứng | Hiện trạng | Còn thiếu | Chủ |
|---|---|---|---|---|
| 14 hoạt động khách | Registry, `tests/browser.test.mjs` | Giao diện và thao tác ở 14 ID | Regression sau từng lần ghép | 0, 8 |
| Hai skin giữ tiến độ | `world.ts`, `Festival.tsx`, bài browser | Ảnh khác nhau, dữ liệu chung, 10 vị trí trực tiếp trên mỗi skin baseline | Đủ 14 hotspot và kiểm tra vùng chạm ở các kích cỡ | 1 |
| Cảnh riêng và hiệu ứng | `scenes.ts`, `LocationScene.tsx`, tài nguyên WebP | Cảnh toàn màn hình và 4 tranh chính mới. Vài cảnh dùng chung tranh | Ảnh riêng cho các cảnh còn lại, trạng thái chờ và lỗi khi cả hai ảnh thất bại | 1, 3, 4, 5, 6 |
| Hai tài khoản chuyển xu | Migration 001 và `tests/wallet.test.mjs` | Ví SQL được kiểm thử PostgreSQL nhúng | Supabase Auth thật, route, hai tài khoản trình duyệt, hai thiết bị và kiểm thử đồng thời | 2 |
| Tiền thưởng và bói vui | `Activity.tsx`, `activityDefinitions`, migration 001 | Cơ chế chơi khách, các quẻ sáng tác và lì xì theo ngày | Kiểm chứng phiên chơi online, thư viện và các nhóm quẻ khác | 2, 3, 4, 5 |
| Android/iPhone thật | Bài Edge 390 px chỉ là hồi quy | Chưa nghiệm thu điện thoại thật | Thiết bị, Safari/Chrome, cảm biến, âm thanh, cài PWA và safe area | 8 |
| Offline và cache | `public/sw.js`, bài browser khách | Cache trang khách và tài nguyên; chưa có endpoint online | Kiểm tra không cache dữ liệu riêng khi tích hợp API. Kiểm tra lỗi khi thử giao dịch offline | 0, 2, 8 |
| Chất lượng | `BASELINE.md`, script kiểm thử, ảnh trình duyệt | Build, typecheck, unit, PostgreSQL nhúng, browser | Lint chính thức, pipeline và tích hợp Supabase thật | 0, 8 |
| Admin và dữ liệu | Chưa có route `/admin` trong baseline | Chưa triển khai | Phân quyền server, draft/publish, kiểm tra cấu hình và rollback | 7 |
| HTTPS công khai | App chạy localhost | Chưa phát hành | Cấu hình hosting, Supabase và quyền triển khai | 0, 8 |
