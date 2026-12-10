# GAP_MATRIX — Wave 2, 2026-12-10

Các trạng thái dịch vụ thật độc lập với kết quả cục bộ. Chi tiết18 mục ở `docs/WAVE2_ACCEPTANCE.md`.

| Phần | Source thực tế / thay đổi | Bằng chứng cục bộ | Chặn nghiệm thu thật |
|---|---|---|---|
| Git | root98cb944 có test/ảnh chưa commit; worktree Wave2 riêng và checkpoint7d99666 | root-preserved + git audit | Commit các tab đến sau nền cần review riêng |
| Cấu hình | runtime-config, .env.example, config checker, Supabase config/templates/environments | unit config rejects placeholder/secret; missing-env report | Chưa tạo loc-staging; chưa có URL/key/ref |
| Auth | API và AccountPanel đã nối; callback canonical origin, token validation, outage giữ refresh | unit provider/session và E2E API fixture | Email signup/login/refresh/logout/recovery trên Supabase thật |
| Tiến độ | account tách guest; owner import, stale response guard; không import Xu | DB import; E2E A→logout→B isolation fixture | Hai account/thiết bị thật và offline resume |
| Ví/lì xì/QR | API/RPC + AccountPanel; Market authenticated gọi server daily | SQL transfer/retry/RLS/daily; QR unit; UI daily fixture |100xu hai account, QR camera, concurrency PostgREST thật |
| Social/shop/inventory | CommunityHub và schema003/005 đã hiện diện | social/admin + economy DB tests | UI/service thật; inbox và consent qua HTTPS |
| Admin/privacy | migration006 lọc private wishes, thu hồi admin giữ audit, serialize publish | full-chain hardening DB test | UUID admin chưa được chỉ định; chưa cấp quyền thật |
| Anti-fraud | client không claim transferable reward; daily server-only; row locks/idempotency | grant assertions, reject client claim | Server verifier gameplay chưa có; test nhiều kết nối staging |
| Offline/private cache | SWv5, anonymous shell, private/no-store và API/Auth network-only | SW privacy unit + offline E2E | Thiết bị thật; cloud cache headers |
| Hosting | Vercel Preview config, production guard, health, no-secret logs | build, guard/config checks, bundle scan | Vercel project/team chưa tạo/kết nối; chưa có HTTPS link |
| Storage | Supabase local config enabled; app chưa upload | Source inventory xác nhận chưa consumer | Cần feature/bucket/policy riêng trước khi cho upload |
| Release | Setup guide, acceptance, ops audit/admin, CI verify | test logs + screenshots | Online/SMTP/staging chưa nghiệm thu; production bị chặn |
