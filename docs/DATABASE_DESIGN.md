# Thiết kế dữ liệu

Tiến độ khách phiên bản 2 lưu theo máy gồm điểm ghé, quẻ đã rút, chữ, loài cá và số lượng, bảo vật, điều ước riêng, trạng thái Bé Mùi và tùy chọn. Giữ số dư và số lượt ước đã lưu từ phiên bản đầu khi nâng cấp.

Migration Supabase tạo hồ sơ, ví, biên nhận, bút toán, lì xì theo ngày và kho quẻ sáng tác. Giao dịch ghi hai bút toán đối ứng trong cùng thao tác SQL. Khóa chống gửi lặp thuộc từng người gửi. Người chơi chỉ đọc ví và nhật ký của chính mình. Kho quẻ công khai theo trạng thái xuất bản.

Bước kết nối tài khoản và dữ liệu cá, nhà, điều ước, hình đại diện thuộc mốc dịch vụ. Bản chạy khách dùng dữ liệu cục bộ.
