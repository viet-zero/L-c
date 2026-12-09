# Baseline 2026-12-09

Checkout: `D:\my_code\app_tet`.

- Git status/branch: không chạy được. `git status --short --branch` và `git branch --show-current` đều báo `fatal: not a git repository`; thư mục `.git` không tồn tại.
- Scripts trong package.json: `dev`, `build`, `start`, `typecheck`; không có lint/test/E2E script.
- `npm run build`: PASS. Next.js 16.5.1 build production, TypeScript pass trong build; routes `/` và `/_not-found`.
- `npm run typecheck`: PASS (`tsc --noEmit`).
- Test suite/unit/integration/E2E: chưa chạy vì không có script.
- Migration: chỉ thấy `202612090001_loc_foundation.sql`; chưa xác minh trạng thái trên Supabase thật.
- Route/API: không thấy `src/app/api`; endpoint trong docs là kế hoạch.
- Thay đổi chưa commit: không thể kiểm tra nếu Git metadata thiếu. Không chạy reset/clean hay xóa file.
