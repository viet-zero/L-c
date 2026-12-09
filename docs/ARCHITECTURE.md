# Kiến trúc

Modular monolith. Tách dữ liệu nội dung, game vận hành trên thiết bị, UI và lưu tiến độ khách. Lớp bản đồ dùng hệ tọa độ chuẩn hóa, camera kéo và thu phóng. Lớp DOM cung cấp các điểm dừng tương đương cho bàn phím và công nghệ hỗ trợ.

Stack đích của master plan là Next.js, TypeScript, Phaser và Supabase/PostgreSQL. Web cài đặt được qua manifest và service worker khi phục vụ qua HTTPS hoặc localhost. Tách hành vi game khỏi persistence để thay bộ lưu cục bộ bằng API theo tài khoản.
