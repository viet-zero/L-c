# Hợp đồng LỘC V3

Wave 0 chốt giao diện chung bên dưới. Các tab đề xuất đổi hợp đồng qua Tab 0.

| Hợp đồng | Đường dẫn thật | Quy ước |
|---|---|---|
| Location và Scene | `src/contracts/loc.ts`, `src/festival/content.ts`, `src/festival/scenes.ts` | Giữ 14 ID trong `locationIds`. Hiện mỗi địa điểm ánh xạ một cảnh và một hoạt động. Scene riêng hiển thị qua `LocationScene.tsx`. |
| MapSkin | `src/festival/world.ts` | Hai skin `island` và `lakeside`. Adapter `mapSkinManifest` xuất tọa độ góc trái và kích thước vùng 0..1. Dữ liệu đường đi nội bộ vẫn ở 0..100. Hai skin baseline có 10 pin và cùng danh sách 14 điểm đến từ giao diện. Tab 1 đưa đủ 14 hotspot vào mỗi skin. |
| Environment | `src/festival/environment.ts`, `src/contracts/loc.ts` | `phaseAt` dùng phút của đồng hồ thiết bị. 05:00 sáng, 10:00 ngày, 16:00 hoàng hôn và 18:30 đêm. Lớp tương thích chuyển `morning` thành `dawn` trong CSS cũ. Wave 1 triển khai blend liên tục và tích hợp tuỳ chọn. |
| Activity và reward | `src/contracts/activities.ts`, `src/festival/Activity.tsx` | Metadata phiên bản 1 quy định input và reward riêng cho khách. Điểm xu hàng ngày, dấu, chữ, cá, quẻ và bảo vật lưu tại máy. API start/finish online do Tab 2 và chủ hoạt động thống nhất, máy chủ duyệt kết quả. |
| Auth và ví | `src/contracts/loc.ts`, `supabase/migrations/202612090001_loc_foundation.sql` | Chế độ khách là runtime hiện có. Adapter phát triển `unavailableWallet` trả lỗi rõ ràng. SQL mở ví 120, lì xì 20/ngày theo múi giờ Việt Nam, chuyển 1–2.000 xu, hạn mức 5.000/ngày. Tiền thật và số dư khách nằm ngoài ví online. |
| Shell và event | `src/app/page.tsx`, `src/festival/Festival.tsx`, `src/contracts/loc.ts` | Route `/` có sẵn. Event hợp đồng chỉ cập nhật giao diện. Bốn tên gồm `activity.completed`, `wallet.updated`, `inventory.updated`, `scene.changed`. |

## API cho Wave 1

| Mục tiêu | Route dự kiến | Dữ liệu |
|---|---|---|
| Phiên và hồ sơ | GET `/api/auth/session` | `AuthState`; hồ sơ công khai dùng ID riêng với email. |
| Ví | GET `/api/wallet` | `WalletBalance` từ phiên máy chủ. |
| Lịch sử | GET `/api/wallet/history?cursor=…` | `WalletHistory`, con trỏ mờ dựa trên thứ tự máy chủ. |
| Chuyển xu | POST `/api/wallet/transfer` | `WalletTransfer` → `WalletReceipt`, dùng UUID chống gửi trùng theo người gửi. |
| Phiên hoạt động | POST `/api/activities/start`, POST `/api/activities/finish` | Client gửi ID và kết quả phiên. Giới hạn và phần thưởng do server quyết định. |

Các dạng JSON theo `ApiResult<T>`. Phân biệt xác thực, phân quyền, dữ liệu sai, thiếu số dư, hạn mức, trùng khóa khác nội dung và dịch vụ chưa sẵn sàng. Ánh xạ lỗi SQL tại route. Response riêng tư dùng `Cache-Control: private, no-store`. Service worker chỉ xử lý cache trang khách và asset công khai.

Schema sản xuất dự kiến có session Supabase xác minh server, RLS mặc định từ chối. Profile public ID, auth user ID và email là các giá trị riêng. Thành phần ví hiện tại là migration nền chưa xác nhận áp dụng lên dự án Supabase thật.
