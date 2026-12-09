# Chạy nhiều worktree LỘC trên máy 16 GB

## Trước khi chạy

```powershell
npm run resources:status
npm run test:module -- src/festival/fishing/model.test.ts
```

`resources:status` chỉ báo các lượt chạy qua script mới. Server hoặc bài test được khởi động bằng lệnh Next/Node trực tiếp hay từ nhánh cũ vẫn cần kiểm tra PID và cổng.

| Tác vụ | Cách chạy trên máy này |
|---|---|
| Sửa một module | Chạy file test liên quan bằng `test:module`. Dùng `npm run lint` và `npm run typecheck` ở mốc kiểm tra phần tích hợp. |
| Xem giao diện | Dùng chung một link do Tab 0 cung cấp. `npm run dev` và `npm start` dùng cùng một chỗ cho server xem lâu. Dừng server bằng Ctrl+C tại terminal đã khởi động khi hết việc. |
| Kiểm tra DB | `npm run test:db` chạy các bộ ví và tài khoản bằng PostgreSQL nhúng với một worker. Supabase thật thuộc bài nghiệm thu riêng. |
| Nghiệm thu production | Tab 0 hoặc QA chạy `npm test`, rồi `npm run build` và `npm run test:e2e` theo thứ tự phù hợp với mốc nghiệm thu. Chờ lượt nặng đang chạy kết thúc. |

## Điều phối

- Các worktree của cùng repository dùng chung một chỗ dành cho **production build, test DB và E2E**. Lệnh đang bận trả mã 2 cùng PID và checkout giữ chỗ. Chốt người giữ lượt nặng trong chat điều phối trước khi chạy.
- Test module, test thường, DB và E2E đều chạy tối đa một worker Node. Giữ các kiểm tra đầy đủ theo mốc tích hợp. Các tab có thể sửa code, rà diff và chuẩn bị dữ liệu trong lúc QA giữ lượt.
- E2E tự mở một server loopback từ build của worktree hiện tại, dùng cùng một trình duyệt với từng context lần lượt, rồi thu dọn cả hai kể cả khi assertion lỗi. Ảnh mặc định vào `test-results/screenshots`. Đặt `LOC_TEST_ARTIFACTS` khi cần lưu bộ ảnh nghiệm thu.
- Nếu terminal bị đóng cưỡng bức, khóa có thể còn lại. Xem `resources:status` và xác nhận với người giữ lượt rằng tiến trình cha lẫn tiến trình con đã thoát trước khi gỡ đúng file khóa đã in. Runner không tự tắt hoặc thu hồi lượt của chat khác.
- Nếu thấy nhiều Node hoặc MySQL, xác định chúng theo cổng nghe và PID cha trước khi gọi là trùng. Chỉ hợp nhất server cùng phiên bản khi chủ các phiên đồng ý. MySQL local có thể thuộc dự án khác. LỘC dùng Supabase/PostgreSQL.

## GPU

Phaser dùng `AUTO`: ưu tiên WebGL khi trình duyệt hỗ trợ và dùng Canvas khi WebGL không khả dụng. Vòng vẽ bản đồ tạm dừng khi đi vào cảnh riêng. Phaser tự xử lý trạng thái mất hiển thị của tab. Giữ giới hạn 30 FPS hiện có. Kiểm tra trình kết xuất trong trình duyệt khi nghiệm thu trên thiết bị. TypeScript, Node.js và Next.js giữ quy trình CPU thông thường.
