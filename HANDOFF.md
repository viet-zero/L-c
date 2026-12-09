# Handoff Wave 0

Điểm xuất phát là commit `fdf3ebe` của bản khách. Nhánh Wave 0 chốt hợp đồng và harness lặp lại được. Các thay đổi đang phát triển ở thư mục chính được từng chat đối chiếu và tách ra theo [quyền sở hữu](OWNERSHIP.md). Không chạy `git reset` hoặc `git clean` để lấy baseline.

## Lặp lại kiểm tra

Node.js 24 và Microsoft Edge. Chạy trong worktree:

```powershell
npm ci
npm run build
npm run typecheck
npm test
npm run test:e2e
```

E2E tự mở và tắt một phiên Next.js loopback. Ảnh ghi ở `test-results` hoặc đường dẫn chỉ định qua `LOC_TEST_ARTIFACTS`. SQL chạy trong PGlite với hai danh tính Auth mô phỏng, không cần kết nối dự án Supabase.

## Nhận việc Wave 1

Đối chiếu [ma trận](GAP_MATRIX.md), [hợp đồng](CONTRACTS.md) và [quyền sở hữu](OWNERSHIP.md). Đưa các thay đổi đang làm vào worktree phù hợp bằng diff theo file, không copy nguyên thư mục chính. Báo commit, test thực chạy và các file shared cần lead nối. Mốc tích hợp tiếp theo là map/cảnh và endpoint ví có Auth thật. Thử Android Chrome và iPhone Safari thật khi có thiết bị.
