# LỘC — Vạn Giới Khai Xuân

Web game du xuân ưu tiên điện thoại. Mốc hiện tại là Làng Khai Xuân với 14 điểm dừng. Xem yêu cầu, thiết kế và các mốc tiếp theo tại [docs](docs/IMPLEMENTATION_ROADMAP.md).

## Chạy tại máy

Cần Node.js 20.9 trở lên.

```sh
npm ci
npm run dev
```

Mở [localhost:3000](http://localhost:3000). Bản đồ hỗ trợ kéo, chụm tay và nút zoom. Điều khiển nhân vật bằng cách chạm lên nền hoặc dùng phím mũi tên khi đã chọn bản đồ.

## Bản sản xuất và PWA

```sh
npm run build
npm start
```

Manifest và service worker hoạt động ở bản sản xuất trên HTTPS hoặc localhost. Cử chỉ lắc phụ thuộc thiết bị và quyền truy cập. Nút chạm luôn có sẵn.

Sổ du xuân của khách, Xu Lộc, bộ cá và lời ước lưu trên trình duyệt. Xu Lộc là điểm trong game. Đổi thiết bị cần tài khoản và bước đồng bộ thuộc mốc dịch vụ. Gửi thiệp qua hộp chia sẻ của thiết bị hoặc sao chép lời chúc.

## Dữ liệu trực tuyến

Thư mục [supabase](supabase) có migration dành cho dự án Supabase có Auth và seed kho quẻ sáng tác. Các hàm SQL xử lý mở ví, lì xì theo ngày và chuyển xu. Bản làng xuân phía trên chạy ở chế độ khách. Tích hợp Auth và API là bước riêng sau khi cấu hình Supabase.

## Hình ảnh

ImageGen tích hợp tạo ảnh làng và một bản minh họa bốn cảnh. Prompt được lưu tại [định hướng hình ảnh](docs/IMAGE_PROMPTS.md). Dữ liệu hoạt động và nguồn văn hóa đặt tại `src/festival/content.ts`.
