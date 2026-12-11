# RELEASE_READINESS — staging online

Staging core PASS: Auth/login/logout/refresh, account isolation, ví/RLS/transfer/daily/history, distinct-key concurrency/idempotency, shop/quà/inventory/friends/inbox, UI thật và4external tests.8 migration đã áp; remote SQL lint0 issue. Local37 unit/4 SQL/build/14activity E2E đạt. Mỗi kết quả có log/ảnh tại docs/evidence.

Chưa đủ điều kiện production:

- Custom SMTP, template TokenHash, email signup/confirmation/recovery và delivery bằng email thật.
- Chỉ định Auth UUID admin rồi test grant/publish/revoke; QA hiện không có admin.
- Camera QR, motion, mobile Safari/Chrome/keyboard, offline/PWA trên thiết bị thật.
- Preview alias rollback/restore đã diễn tập giữa hai bản có runtime source giống nhau. DB backup/restore trên môi trường tách riêng vẫn cần kiểm; không reset staging đang có dữ liệu.
- Quyết định gameplay server verifier nếu muốn cấp thưởng Xu chuyển nhượng; hiện client claim503 đúng thiết kế.
- Rà soát quyền/nguồn asset và giới hạn plan trước phát hành. Leaked-password protection chưa bật trên Free; không coi Advisor đã hoàn toàn sạch.

Vercel chỉ Preview; guard chặn production. Main alias cũ không được promote. Không reset/clean root có thay đổi. Giữ toàn bộ audit/ledger/test account; user quản lý SMTP và admin identity.

GitHub auto Preview đã kiểm sau branch-domain binding: push142d654 tạo READY và canonical alias tự khớp deployment; Edge HTTPS chạy lại PASS, bypass được thu hồi. Xem docs/evidence/supabase-live/vercel-autodeploy-verification.json.

## Wave 4A — cập nhật 2026-12-11

Nền a21c206, lead ở codex/wave4a-integration. Audit/checkpoint và baseline PASS được ghi tại docs/evidence/wave4a. Native PG17.12 restore từ staging snapshot đã khớp65bảng và giữ26LOC RLS; admin grant/draft/publish/revoke chỉ thử trên bản sao, không thay quyền cloud. Full Supabase-service/off-site DR chưa nghiệm thu. Tab C đã tích hợp journal owner guard, Tab B và QA Tab D đang nhận bàn giao. Brevo đang được user cấu hình; designated admin chưa có Auth account. Xem HANDOFF.md và docs/WAVE4A_OPERATIONS.md; main/production tiếp tục giữ nguyên.
