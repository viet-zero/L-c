# Lộ trình hiện hành

Wave1 code mới nhất tại98cb944 đã có AccountPanel/Auth/wallet/progress API, CommunityHub/social/shop/inventory và admin versioning trên schema003/005. Báo cáo cũ nói chưa có API hoặc schema social còn xung đột đã lỗi thời với nền này.

Wave2 dùng branch loc/wave2-online, bảo toàn root dirty changes trước khi sửa. Đã tách account/guest progress, cố định Auth origin/session handling, nối daily online trong Market, bảo vệ private wishes/public profiles, thu hồi admin không mất audit, serialize publish và bổ sung migration006. Có env/config/email templates, Vercel Preview guard, CI verify, bundle scan và hướng dẫn staging.

Mốc tiếp theo cần user tạo hai project loc-staging, kết nối Supabase/Vercel hoặc đặt key trong secret settings, cấu hình SMTP và hai account test. Sau đó apply migration có dry-run vào đúng staging, chạy real harness và checklist18 mục. Storage chưa upload nên chưa mở bucket public.

Production chưa được cho phép; giữ deployment gate chặn. Chỉ cân nhắc mở release sau dịch vụ thật, thiết bị thật,log/backup/rollback rehearsal và xác nhận nghiệm thu riêng. Các commit đến sau nền từ root/worktree khác phải review trước khi tích hợp.
