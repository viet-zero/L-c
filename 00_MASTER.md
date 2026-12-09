# LỘC — Vạn Giới Khai Xuân: Master plan

## Mục tiêu
Web game du xuân tiếng Việt, mobile dọc trước, desktop responsive. Người chơi vào thẳng bản đồ với tư cách khách. Ưu tiên trải nghiệm nhỏ gọn; phòng realtime là phần mở rộng sau khi luồng chính ổn định.

## Sản phẩm
- Bản đồ làng Việt dạng tranh thu nhỏ, hotspot theo tọa độ chuẩn hóa, kéo/zoom tùy chọn; vào cảnh riêng và quay lại giữ trạng thái.
- HUD ví, hồ sơ, túi đồ, bạn bè, cài đặt. Guest chơi ngay; tài khoản đồng bộ và chuyển quà khi backend sẵn sàng.
- Giữ 14 hoạt động hiện có: letters, market, lion, lantern, tree, fishing, fortune, luck, incense, bau, lim, choi, pet, treasure.
- Art direction: 2D/2.5D Việt Nam, bảng màu đỏ #8D1C2B, vàng #D4AD59, giấy #F8EACD, ngọc #397D68, đêm #241C35; Be Vietnam Pro và Noto Serif. Asset cần nguồn/quyền rõ.

## Kiến trúc đích
Next.js/React cho shell và UI; Phaser chỉ cho cảnh/game cần animation; Supabase Auth/Postgres/RLS/Realtime cho dịch vụ. Giữ stack hiện có, tránh dependency tùy tiện.

## Quy tắc dữ liệu và dịch vụ
- Location ID ổn định, tách nội dung khỏi MapSkin/SceneSkin. Skin không chứa nghiệp vụ hay số dư.
- Environment hỗ trợ auto/manual, timezone, morning/day/sunset/night, reduced motion và audio. Auto dùng giờ thiết bị cho hình ảnh; phần thưởng online theo giờ máy chủ.
- Server quyết định thưởng online; client không gửi số xu đáng tin cậy. Guest progress độc lập và không nhập số dư vào ví online.
- Ví Xu Lộc dùng số nguyên; chuyển quà có idempotency key, lịch sử cursor, giao dịch nguyên tử; không tiền thật, không cược bằng xu chuyển nhượng.
- Auth status guest/authenticated/loading; phiên xác minh phía server; thông tin công khai không chứa email; RLS deny-by-default; service key chỉ phía server.
- Event names: activity.completed, wallet.updated, inventory.updated, scene.changed. Event từ client không cấp thưởng.

## Chất lượng và phát hành
Kiểm tra build, lint/typecheck, unit/integration/E2E; xác nhận mobile Safari/Chrome trên thiết bị thật, offline/PWA và giao dịch bằng tài khoản thật. Không tuyên bố đã nghiệm thu những gì chưa chạy. Không triển khai công khai khi chưa cấu hình hosting, Supabase và quyền triển khai.

## Quy trình
Tab 0 audit và chốt hợp đồng; tab khác chỉ sửa ownership được ghi tại OWNERSHIP.md. Mỗi phần giao bằng commit, log kiểm tra, ảnh UI khi có, danh sách file, blocker và hướng tích hợp. Migration mới cần prefix duy nhất do lead cấp; không sửa migration đã áp dụng. Không xóa thay đổi chưa commit.
