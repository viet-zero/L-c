# GAP_MATRIX — Wave4A, 2026-12-11

Nguồn sự thật: source hiện hành, HANDOFF.md và docs/evidence/wave4a. Wave2/Wave4D snapshot cũ là lịch sử, không thay kết quả mới.

| Yêu cầu | File/bằng chứng | Trạng thái thật | Owner / còn thiếu |
|---|---|---|---|
| Audit/bảo toàn | git-inventory,root-integration-comparison,final-secret-preservation-check |52root files cùng hash,27status entries giữ nguyên; private patch/copy/bundle; branch cũ còn | Lead; không reset/clean |
| Nhận B/C/D | HANDOFF_WAVE4B/C/D,commit history | Đã review/cherry-pick; conflict auth-economy giữ cả reward/journal/inventory tests | Lead |
|14 hoạt động/2 map/scene/offline | final-test-e2e.log,final-screenshots | PASS local Edge,320/390/768/1440; cached artwork fix có assertion | Thiết bị thật còn chờ |
| Env/Publishable | runtime-config,.env.example,config-check,vercel-config-audit | Auth/Data API thật PASS; names/scopes-only; frontend actual-secret scan0 | Lead; không secret Git/bundle |
| Schema/RLS/RPC | migration-manifest/apply/postflight,catalog-after |11 migration,28RLS,39 functions,21policies,6 triggers; no pending; lint0 | Lead; prefix kế tiếp202612110004 |
| SMTP/email/recovery | WAVE4A_OPERATIONS,final-service-audit | WAIT Brevo do user cấu hình; confirmation/security giữ nguyên | User lưu SMTP rồi kiểm thư thật |
| Auth/session/guest sync | online-core.log,online-browser*.json | PASS real login/logout/refresh,A→guest→B; import bỏ Xu | Lead |
| Ví/social/economy | online-core,online-concurrency proofs | PASS transfer/daily/ledger/shop/gifts/inventory/friends; race/replay/conflict/refund | Giữ audit/test data |
| Gameplay rewards |110001,useServerReward,online-gameplay-verification |6skill/quest×5 Xu,1/game/ngày,max30hiện tại; verified real,concurrent once | Không tuyên bố chống bot tuyệt đối |
| Inventory labels |110003,api/inventory,community-hub,UI proof | Owner đọc disabled collectible metadata; others/anon hidden; shop chỉ4enabled | PASS SQL/API/UI |
| Tarot/journal |110002,fortune/journal API/UI,online-journal-verification |1/3card,share/favorite; sessionowner403,RLS,cross-session sync PASS | AI provider/two physical devices chưa kiểm |
| Admin | operations/admin.sql,native recovery,online nonadmin403 | Native grant/draft/publish/revoke/audit PASS; live negative PASS | Designated Auth account chưa tồn tại; chưa grant cloud |
| Backup/restore | db-recovery-rehearsal,db-recovery-verification |67 tablehashes +catalog/grants match,28 LOC RLS/11 migrations,local cluster stopped | Full Supabase services/off-site key recovery chưa thử |
| Security/logs | remote-sql-lint,health/security-advisor,runtime-5xx-check | Health0,lint0; intentional RPC/private-table advisories và leaked-password feature còn | Không tự mua plan/đổi bảo mật |
| SW/private cache | sw-privacy unit,local offline,private HTTP headers | PASS source/local/header checks | Protected Preview PWA và physical device pending |
| Staging/GitHub | deployment-verified,Git SHA,canonical alias | Preview autodeploy; source mới đã đưa lên online branch | Final alias/READY đối chiếu khi chốt |
| Main/production | predeploy + Vercel project guard,RELEASE_READINESS | Chưa cập nhật main/chưa production | Chỉ sau release criteria và xác nhận |
