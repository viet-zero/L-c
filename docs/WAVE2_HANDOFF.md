# Wave 2 handoff — 2026-12-10

## Bản nền và bảo toàn

Branch `loc/wave2-online`, worktree `C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave2-online/app_tet`, từ root98cb944. Root có test fortune và6ảnh chưa commit, đã sao chụp vào `docs/evidence/wave2/root-preserved` và commit7d99666. Root và các worktree khác được giữ nguyên. `worktree-audit.json` ghi trạng thái; không merge mù các nhánh cũ.

## Thay đổi đã triển khai

- Runtime config kiểm tra URL/key/origin, reject placeholder và service_role/secret key cho app. Callback dùng canonical origin, no-store/no-referrer; provider503 giữ refresh cookie. SQL errors có code/message chuẩn; log chỉ event/requestId/code/status.
- Guest/account progress được tách. Account mới không union dữ liệu account trước; logout phục hồi guest save; response trễ kiểm tra session generation. Market online daily gọi server, không cộng Xu local thay cho ví account.
- Migration006 bổ sung privacy wishes/public profile, friend-only, thu hồi admin giữ audit, khóa publish theo key, kiểm tra trường thiếu/null, mua item giá0. Giữ migrations001..005 nguyên bản.
- SWv5 chỉ cache anonymous shell/public static; API/Auth/Authorization/private/no-store không vào shared cache.
- Supabase local config, templates xác nhận/recovery, environments.json với cloud project chưa cấu hình. Vercel Preview config, production guard, health không chứa secret, CI verify, bundle scanner, ops audit/admin scripts.
- Hướng dẫn tạo Supabase/Vercel loc-staging và nhập secret trực tiếp: `SETUP_STAGING_VI.md`. Danh sách env theo source: `ENVIRONMENT.md` và inventory JSON.

## Kiểm tra thực sự đã chạy

| Lệnh | Kết quả / log |
|---|---|
|npm run typecheck|PASS — evidence/wave2/typecheck.log|
|npm run lint|PASS — evidence/wave2/lint.log|
|npm test|31 PASS — evidence/wave2/unit.log|
|npm run test:db|4 PASS — evidence/wave2/database.log|
|npm run build|PASS — evidence/wave2/build.log|
|npm run security:bundle|PASS — evidence/wave2/bundle-scan.log|
|npm run test:e2e|PASS — evidence/wave2/e2e.log|
|npm run predeploy với VERCEL_ENV=production|Bị từ chối đúng thiết kế — production-gate.log|
|npm run config:check|BLOCKED/missing values đúng hiện trạng — configuration.log|
|npm run test:online|SKIP1, chưa có dịch vụ thật — real-services.log|

Baseline trước thay đổi: typecheck/lint/19unit PASS trong các baseline-*.log. Runner trước đó chưa đưa fortune/QR/social-admin tests vào lệnh đầy đủ; Wave2 đã thêm chúng. Bài DB full-chain áp001..006 trong PostgreSQL nhúng; không chứng minh concurrency nhiều kết nối. Unit Auth dùng provider/cookie fixture; E2E account isolation dùng API fixture chỉ trong test, không phải Supabase online.

E2E chơi đủ14hoạt động,2skin,giữ tiến độ,ngày đêm,offline,back/invalidscene; thêm A→logout→B không lẫn guest/account và online daily UI không ghi guestcoins. Có7ảnh tại evidence/wave2/screenshots; `account-isolation-fixture-390.png` là fixture có ghi rõ trong tên. Viewport Edge trênWindows390x844/desktop1440x1000; không phải thiết bị iPhone/Android thật.

## Blocker dịch vụ thật

User đã chọn Supabase/Vercel `loc-staging`, chưa tạo project hoặc kết nối. Chưa có project ref,URL/key,SMTP/domain người gửi,hai account test,UUID admin,URL HTTPS Preview. Không apply lên cloud,không grant admin thật,không deploy production hoặc resetdatabase. Storage chưa có upload consumer/bucket trong app.

Sau khi user tạo project: xác nhận ref là staging, dry-run migrations,apply córeview,cấu hình SMTP/templates/URL allowlist,deployPreview,kiểm tra health, chạy `test:online` với chốt LOC_ALLOW_TEST_MUTATIONS và checklist `WAVE2_ACCEPTANCE.md`. Signup/email/recovery,QR camera,admin thật,concurrency cloud vàrollback rehearsal vẫn cần bằng chứng riêng.

## Tích hợp tiếp

Review branch và source hashes/file list trong evidence/wave2. Không chép ngược toàn bộ worktree vào root có thay đổi; nhận commit từng lát từ cùng nền. Những worktree cũ chưa được tự rebase. Production gate chỉ được mở sau nghiệm thu online và yêu cầu release riêng.

## Follow-up integration,2026-12-10

Current live status supersedes the earlier cloud-not-created section above: user created Supabase ref btglolctzfhcuaaqugfj and Vercel project viet-zero/loc-staging. CLI Vercel authenticated, source Publishable aliases fixed, content9a35 and reviewed root art/QA integrated. GitHub automatic Preview verified. Live anonymous Auth reachable; catalog schema-missing; Supabase CLI token still missing.37unit/4DB/current build/local14activity E2E PASS. See LIVE_STAGING.md and evidence/staging-live for current results. No authenticated online acceptance or production release is claimed.

## Mốc Supabase thật mới nhất

User đã hoàn tất CLI login và xác nhận riêng2QA. Đã áp8migration/seed, cấu hình Auth URL,4external tests PASS gồm API/refresh/RLS, HTTPS UI và distinct-key overspend/refund. Mốc cloud-not-created/CLI-missing ở các phần lịch sử phía trên đã lỗi thời. Nguồn hiện hành: SUPABASE_LIVE_HANDOFF.md, WAVE2_ACCEPTANCE.md và evidence/supabase-live. SMTP và admin positive/hardware/rollback rehearsal vẫn chờ.
