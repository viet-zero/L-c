# Pending Tab7 — bảo lưu bản nháp đang phát triển

Các file tại đây được chụp từ root khi các tab vẫn đang chạy, đã được commit trong checkpoint `8e4ba6f`. Bản gốc ở root không bị di chuyển hoặc xóa. Chỉ snapshot độc lập dời bản nháp ra khỏi runtime.

`202612090003_social_shop_admin.sql` và account migration003 cùng tạo `loc_friendships`/`loc_inventory` với cột và RPC khác nhau. Áp dụng chung sẽ lỗi hoặc làm route gọi sai schema. Vì vậy SQL này không thuộc chuỗi migrations được nghiệm thu. Các route social/shop đi kèm được giữ cùng bản nháp; chưa có UI consumer trong snapshot.

Hướng tích hợp: dùng account003 làm schema canonical hoặc đề xuất adapter rõ; hòa giải tables/RPC, cấp migration006 duy nhất, kiểm tra RLS/idempotency/concurrency và UI rồi mới đưa routes vào `src/app/api`. Không chạy file pending bằng công cụ tự apply migrations.
