# GAP_MATRIX — sau kết nối Supabase thật

Chi tiết: docs/SUPABASE_LIVE_HANDOFF.md; bằng chứng docs/evidence/supabase-live.

| Yêu cầu | Source/bằng chứng | Trạng thái thật / owner |
|---|---|---|
| Git/tab integration | 9a35content + art/UI/QA đã review; branch loc/wave2-online | Đã tích hợp; root9a35 vẫn nguyên; branch cũ giữ nguyên; audit cuối ghi2checkout cũ không còn đăng ký |
|14activity/2 map/15 fish/fortune/ritual/pet/audio/art | registries→scene→activity, E2E local14/14 | PASS local; thiết bị vật lý chờ QA |
| Env/Publishable Key | runtime-config, .env.example, config checker, API probes | PASS với key mới; server không dùng key làm Bearer |
| Migration/RLS/RPC/trigger | migrations001..005,AI100001,006,007; catalog/grants |8đã áp,26 bảng RLS; không pending migration/seed; lead |
| Auth/session/refresh/logout | API+AccountPanel, external API/browser tests | PASS bằng2 QA thật; không phải fixture |
| Signup/email/recovery | templates+source callback; auth-push error evidence | BLOCKED Custom SMTP/template entitlement và email thật; operator |
| Guest/account sync | server import + browser A/logout/B | PASS không import Xu, không lẫn chữ; nguồn guest giữ nguyên |
| Ví/daily/history/QR | API/RPC, browser screenshot, direct RLS | PASS HTTP/UI/QR render; camera máy thật chưa kiểm |
| Concurrency/idempotency | concurrent same key + distinct-key overspend + refund | PASS nhiều HTTP request thật; không âm, không double debit |
| Shop/gifts/inventory/friends/inbox | API tests+CommunityHub4products | PASS dịch vụ thật; giữ ledger/test data |
| Admin | server guard+SQL tests+QA nonadmin403 | Negative gate PASS; positive admin chờ Auth UUID chỉ định |
| Security |007trigger grants, SQL lint, advisor, bundle scan | Lint remote sạch; advisory RPC/private-table có chủ đích; leaked-password feature còn disabled |
| SW/offline/privacy | source privacy guard, local offline E2E, private headers thật | PASS local+headers; protected Preview/device offline còn chờ |
| Vercel/GitHub | Preview canonical URL, Node24, exact SHA metadata | Push142d654: READY và canonical alias tự khớp commit; không promote/main deployment |
| Storage | chưa có upload consumer | Không mở public bucket; feature/policy riêng khi có yêu cầu |
| Release/rollback | predeploy production guard, ops guide, readiness | Không production; SMTP/admin/device/DB restore rehearsal chưa đủ |

## Wave4A checkpoint — 2026-12-11

| Yêu cầu mới | Bằng chứng | Trạng thái / owner |
|---|---|---|
| Bảo toàn refs và code chưa commit | wave4a/git-inventory.json, private bundle/patches, root-integration-comparison.json | PASS checkpoint; root không bị ghi đè / lead |
| Backup/restore cô lập | wave4a/db-recovery-verification.json | PASS nativePG17.12:65tablehashes,26LOCRLS; full Supabase/off-site DR chưa kiểm / lead |
| Admin grant/revoke/audit operator | supabase/operations/admin.sql; native clone proof | PASS trong clone; cloud chờ designated account xác nhận / lead+user |
| SMTP và email | user chọn Brevo, Auth settings giữ nguyên | WAIT user cấu hình; delivery/signup/recovery chưa kiểm |
| Tab C journal/Tarot | fadbaba,01632df→lead;41unit | Đã tích hợp; live multi-session chờ deploy/migration |
| Tab B skill verifier | branch codex/wave4b-gameplay-rewards | Đang review async account guard và SQL compatibility; chưa apply |
| Tab D QA mới | yêu cầu bàn giao đã gửi | Chờ combined-source QA, không dùng báo cáo Wave2 thay thế |
