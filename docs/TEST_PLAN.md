# Kế hoạch kiểm tra

Luồng chính: mở bản đồ ở chiều rộng 390 và desktop, điều khiển camera, mở địa điểm từ bản đồ và danh sách, chơi đến kết quả, đóng bằng Esc, tải lại và xem tiến độ. Kiểm tra thao tác chạm khi cảm biến bị từ chối, và kiểm tra lựa chọn giảm chuyển động.

Kiểm tra lưu trữ: chuyển từ `loc-coins`/`loc-wishes`, ghi nhiều lần, reload, giới hạn lì xì theo ngày Việt Nam, hiển thị điều ước nhập bằng ký tự HTML.

Mốc online chỉ nghiệm thu sau khi thử đăng nhập, đọc chéo tài khoản, gửi lặp, giao dịch đồng thời, thiếu số dư, và khôi phục sau lỗi.

## Kết quả bản làng xuân

- Biên dịch bản sản xuất thành công với Next.js và TypeScript.
- Edge desktop và màn hình dọc 390 px: kiểm tra 14 điểm dừng, camera, chụm tay mô phỏng, gửi lời chúc qua clipboard, tiến độ sau khi tải lại, nâng dữ liệu từ bản cũ và mở PWA khi ngắt mạng.
- PostgreSQL cục bộ (PGlite): đã áp dụng migration và seed trên mô hình Auth tối thiểu, kiểm tra quyền đọc ví, chặn sửa trực tiếp, nhận lì xì một lần trong ngày, gửi lại cùng khóa, xung đột khóa, thiếu số dư và bút toán hai phía.
- Còn cần thử cảm biến và cài PWA trên iPhone, Android thật. Tài khoản Supabase thật và giao dịch đồng thời thuộc nghiệm thu mốc dịch vụ.

## Kết quả bản đồ và khung cảnh mới

- Edge desktop và màn hình 390 px: kiểm tra đi đến điểm dừng, chuyển cảnh, thao tác trong tranh, chụm tay và đặt lại góc nhìn.
- Hoàn thành chuyến du xuân. Đọc lại bảo vật và điều ước kèm chữ trong Sổ du xuân. Đổi khung cảnh làng rồi tải lại và kiểm tra dấu đã nhận.
- Kiểm tra khung cảnh đổi giờ cùng bản đồ. Bốn ảnh dành riêng cho các cảnh chính được gọi khi vào cảnh tương ứng.
