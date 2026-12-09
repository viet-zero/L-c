# QA Wave 1 — bản tích hợp đã kiểm tra

Ngày 2026-12-09, branch `loc/wave1-verified`. Build và E2E chạy trong worktree riêng. Hash source được ghi tại `evidence/source-hashes.json`.

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| TypeScript | PASS | [Log](evidence/typecheck.log) |
| ESLint | PASS | [Log](evidence/lint.log) |
| Unit và contract | 17/17 PASS | [Log](evidence/unit.log) |
| Database/PGlite | PASS, áp dụng migrations 001–004 | [Log](evidence/database.log) |
| Production build | PASS | [Log](evidence/build.log) |
| Browser E2E | PASS, đủ 14 hoạt động | [Log](evidence/e2e.log) |

Edge 158.0.4370.61 trên Windows, viewport mobile 390×844 có touch và desktop 1440×1000. Các luồng được thực hiện qua UI: gói bánh, lì xì, xin chữ, câu cá (hụt/câu/giữ/thả), hoa đăng, cây ước, múa lân, bầu cua, Quan họ, Bài Chòi, tìm bảo vật, Bé Mùi, Thần Tài, cảm biến bị từ chối, quẻ sáng tác, sáu hào Kinh Dịch, chỉ đỏ và năm nghi thức.

E2E so sánh toàn bộ guest progress sau khi đổi skin và reload; kiểm tra tranh hồ ban đêm, reload offline và chơi tiếp, browser back, URL cảnh sai, API 401/403 và no-store. Không ghi nhận pageerror. Đây là viewport mô phỏng, chưa thay thế kiểm tra iPhone/Android thật.

Ảnh thực tế:

- [Map mobile](evidence/screenshots/map-390.png)
- [Map desktop](evidence/screenshots/map-desktop.png)
- [Câu cá](evidence/screenshots/fishing-390.png)
- [Kinh Dịch](evidence/screenshots/fortune-390.png)
- [Bé Mùi](evidence/screenshots/pet-390.png)
- [Hồ ban đêm](evidence/screenshots/pond-night-390.png)

Đã xem ảnh map mobile, desktop và hồ ban đêm. Bố cục nhãn hotspot mobile và quyền sử dụng asset cũ vẫn cần rà soát trước khi phát hành.

Database dùng Auth stub với trường `raw_user_meta_data`, không dùng tài khoản người thật. Bài kiểm tra xác nhận RLS, chuyển 100 xu A→B, retry, xung đột khóa, số âm, tự gửi, thiếu tiền, chặn người nhận, nonce replay, quyền claim chỉ dành cho server, audit và outbox. Chưa nghiệm thu giao dịch đồng thời qua nhiều kết nối hoặc Supabase online.

Các lỗi đã xử lý: engine mới chưa gọi từ UI; catalog trỏ tới SVG không tồn tại; manifest và hit area runtime khác nhau; browser back không hoạt động từ root; đóng chuỗi cảnh quay về cảnh cũ; offline thiếu scene/atlas; client tự gọi claim thưởng; JSON guest sai kiểu làm UI crash; typing Auth session; số đếm nghi thức không khớp. Schema social xung đột được bảo lưu trong pending và chưa áp dụng chung.

Giới hạn và hướng tiếp theo nằm trong `CONTRACTS.md`, `OWNERSHIP.md`, `INTEGRATION_HANDOFF.md` và `RELEASE_CHECKLIST.md`. Các tab vẫn đang ghi ở root là công việc tiếp theo, chưa thuộc phạm vi snapshot này. [Danh sách file](evidence/changed-files.txt) và [worktree tiếp theo](evidence/next-worktrees.json).
