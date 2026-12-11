> Historical Wave2 evidence. Current Wave4A state: [HANDOFF](../HANDOFF.md), [readiness](../RELEASE_READINESS.md), [live staging](LIVE_STAGING.md). New verifier is active and tested; old503 claims below describe the prior snapshot.

# Wave2 acceptance — 2026-12-10

Môi trường thật được phép: loc-staging/btglolctzfhcuaaqugfj. Bằng chứng tại evidence/supabase-live, hướng dẫn tại SUPABASE_LIVE_HANDOFF.md.

| # | Nghiệm thu | Kết quả |
|---|---|---|
|1|Git/worktrees|Đã audit/bảo toàn; source theo nhóm commit, root và worktree khác không bị ghi đè|
|2|Docs theo source|Contracts/ownership/gap/roadmap và live handoff được cập nhật|
|3|Env/key|Config PASS; Publishable mới đã gọi Auth/Data API thật; secrets chỉ local/settings|
|4|Dev/staging/prod|Dev local config sửa CLI3; staging Auth overlay riêng; production disabled|
|5|Schema/RLS/RPC/triggers|26 bảng RLS;4 trigger đã thu hồi EXEC dư thừa; SQL lint remote0 issue|
|6|Apply cloud|PASS8 migration;seed6 quẻ,catalog4 item từmigration003; dry-run cuối không pending|
|7|Auth integration|PASS login/session thật qua UI/API và Publishable Key|
|8|SMTP/email/recovery|BLOCKED Custom SMTP/mẫu mail trên Free; chưa gửi/nhận mail thật|
|9|Login/logout/refresh|PASS API và HTTPS browser; refresh bằng cookie thật|
|10|Guest sync|PASS import không Xu và A/logout/B không lẫn dữ liệu|
|11|Ví/transfer/daily/history/QR|PASS thực; QR render; camera chưa kiểm|
|12|Friends/gifts/shop/inventory|PASS API; shop4 item thật qua UI; inbox/profile load thật|
|13|Admin|PASS nonadmin403; positive grant/publish/revoke thật chờ người được chỉ định|
|14|Concurrency/fraud|PASS same-key replay, distinct-key overdraft, conflict409, balances refunded; direct wallet writes denied|
|15|SW/private cache|Unit/local offline PASS, HTTPprivate/no-store thật; protected Preview+device SW còn chờ|
|16|HTTPS staging|PASS protected Preview, Git push142d654 tự gán canonical alias đúng SHA/READY; browser chạy lại PASS, real screenshots|
|17|Logs/security/rollback|Logredaction,bundle,advisor/grants PASS reviewed; Preview alias rollback/restore đã kiểm; DB restore rehearsal chưa thực hiện|
|18|Hướng dẫn phát hành|Có; production chưa được phê duyệt|

Bốn bài external sử dụng tài khoản Auth thật nhưng operator-confirmed, không có email delivery test. Chưa thể đánh dấu toàn bộ Wave2/production hoàn thành. Client activity reward vẫn fail closed vì chưa có trusted verifier. Không dùng build thành công thay cho nghiệm thu các phần còn chờ.
