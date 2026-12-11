# HANDOFF — Wave4A, 2026-12-11

Staging core được tích hợp và kiểm thử dịch vụ thật; SMTP/email và designated admin còn chờ. Không phát hành production hoặc cập nhật main.

## Source và tích hợp

Nền a21c206 trên loc/wave2-online. Lead làm ở `C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave4a-integration/app_tet`, branch codex/wave4a-integration; chuyển lên online checkout bằng fast-forward khi sạch rồi push GitHub. Canonical Preview: https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app (Vercel Authentication).

Đã review B948d327+de7c8ab, Cfadbaba+01632df, Db6ce61f+5ffcf18. Conflict duy nhất trong auth-economy SQL test được hợp nhất giữ đủ assertions reward authority,journal RLS và metadata inventory. B giao verifier/UI6game,C giao Tarot/journal,D review độc lập recovery scope; D không chạy full online/E2E, bằng chứng mới là lượt lead thực hiện.

Các sửa lead: owner-private metadata cho collectible disabled (110003); map P0001 tại provider boundary để trả409/429 đúng hợp đồng; preflight Vercel linked project và retry riêng SSO challenge trước function execution trong core test; sửa loader ảnh đã cache khi account hydration remount. Failure logs được giữ riêng, không coi các lượt thất bại là PASS.

Root D:/my_code/app_tet vẫn branch loc/wave1-integration,HEAD9a35f9d với27status entries;52file snapshot có hash không đổi. Private patch/staged patch/file copies/Git bundle nằm tại test-results/wave4a-preservation và không lên Git. Không reset,clean,force push hoặc xóa database. Worktree/branch cũ được audit; không merge mù nhánh cũ hoặc chép ngược cả thư mục.

## Database và môi trường

Supabase staging duy nhất btglolctzfhcuaaqugfj:8 migration cũ canonical SQL không đổi, đã dry-run/apply3file mới110001gameplay,110002journal,110003owned inventory metadata. Tổng11,28 LOC tablesRLS,39 functions,21policies,6 triggers; postflight không pending/seed và remote lint0.006original mixedCRLF/LF được đối chiếu hash nguyên bản và SQL normalized, không bị chỉnh nội dung. Prefix lead tiếp theo202612110004.

Vercel viet-zero/loc-staging giữ APP_ORIGIN canonical branch loc/wave2-online,Publishable mới,LOC_ENVIRONMENTstaging. CLI link checkout có thể cập nhật OIDC trong ignored .env.local; biến QA được kiểm còn đủ. Không pull production env,không đưa secret vào log/Git/bundle. Storage0 bucket/0 object,chưa có upload consumer.

## Bằng chứng đã chạy

Local:42 unit,5 SQL,lint/typecheck/build/bundle PASS.14 hoạt động/2 skin/scene/day-night/progress/offline,viewport320/390/768/1440 PASS trên Edge; có ảnhfinal-screenshots. Sau cached artwork fix chạy lại unit/build/E2E và kiểm loader ẩn sau image.decode. Không phải iPhone/Android thật.

Real staging trên source dc7d366 (backend không đổi trong UI fix05d35a4):

- API core: Auth/login/logout/refresh,private cookies,no-store,RLS đọc chéo/ghi ví bị chặn,transfer100+1/replay/refund101,dailyonce,guest import bỏ Xu,shop35/gift/friends/inventory,nonadmin403.
- Journal:2sessionA,accountB riêng,owner mismatch403,raw RLS cross-account read/write denied,favorite/unfavorite đồng bộ. Dùng ownerId Auth UUID từ journal; profile.id/profile.publicId là mã công khai8số, không thay cho Auth UUID.
-6game server-verified: correct sequence/time,rejectfake/foreign/incomplete,actionreplay/conflict,concurrent finish1award,5 Xu/game và6unique nontradeable collectibles; daily20once. API test cấp30 Xu A qua gameplay hợp lệ, không mint bằng SQL.
- Edge UI: A/logout/guest/B,ví/history/QR/shop; B gói bánh nhận5 Xu thật,bộ sưu tập hiển thị tên. dedicated gameplay UI proof được giữ trước lượt browser thường tiếp theo.
- Concurrency:2differentkeys chuyển toàn bộA,1success/1insufficient,replayởbalance0,payloadconflict409,refund quaAPI trả balances; giữ ledger. Public-profile test tạm consentQA_B rồi restoreprivate trongfinally,không lộ email/Auth UUID.

Sau các bài economy, QA A85 Xu,B125 Xu; dữ liệu test và audit được giữ. Core suite tiêu35 Xu/mỗi lần và cầnA>=101, hiện không đủ để chạy lại nguyên bài; dùng chuyển hợp lệ/earning theo policy hoặc chờ daily, không top-up SQL. Không chạy lại chỉ để lấy log đẹp. Các test journal/gameplay có artifacts và nonce resume riêng ignored.

Các bypass tạm được tạo/thu hồi trong finally, SSO không bị tắt. Log request30phút trên dc7d366 không thấy5xx. Health Advisor complete0 issues; Security Advisor còn1anon public-profile,31authenticatedSECDEF RPC,12RLS-no-client-policy tables và leaked-password protection disabled. Đây không phải report sạch toàn bộ hoặc production ready.

## Backup/restore đã thực hiện

PostgreSQL native17.12 từ EDB, checksum chính thức verified,không system service. Snapshot exported repeatable-read dùng chung cho pg_dump và hash; scope public/auth/storage/supabase_migrations. Archive AES-256-GCM,key DPAPI CurrentUser,privateACL; không ghi password nguồn. CLI chỉ khởi tạo DBloginngắnhạn; không ghi business rows nguồn.

Decrypt archive và pg_restore transaction vào cluster mới listen127.0.0.1;67bảng khớpcount/hash,catalog table/function/policy/trigger/grants khớp,28RLS/11 migrations. Bản sao QA kiểm deny→grant→private draft→publish→revoke→deny và audit/idempotent membership. Cloud admins0. Cluster dừng trongfinally;plaintextdump xóa,encryptedarchive/key và clone được giữ ngoàiGit.

SQL restore không khởi chạy Supabase Auth/Storage service,không nghiệm thu Authlogin sauDR hoặc offsite. DPAPI gắn profile máy này; cần operator vault/key độc lập và môi trường được phép riêng để diễn tập ngoài host. Storage objects không nằm trong SQL; hiện count0. App rollback chỉ chọn deploymentREADY Preview cùngproject,giữAPP_ORIGIN; không mặc định promote/rollback production. DB sửa tiếp bằng migration,không down/reset/drop dữ liệu staging.

## Blocker và bước tiếp theo

User chọn Brevo,đang cấu hình; lead không đổi confirmation/security. Email admin được chỉ định chỉ ở .env.local,Auth matching account0/confirmedfalse; chưa grant. Sau user báo lưu SMTP: verify sender,áp template TokenHash đúngcallback,kiểm signup/nhậnthư/confirm/recovery/replay thật. Người dùng đăng ký và xác nhận account admin,đăngnhập để bootstrapprofile; lead xác minh UUID/emailconfirmed trước grant. Nếu cần automated positiveHTTP admin,credentials đặtlocalignored,không chat. Chưa positive admin trên cloud.

Thiết bị thật/camera/motion/audio/PWA/performance,liveAIprovider/billing,full Supabase/offsiteDR và asset rights/release criteria còn cần nghiệm thu. Main vẫn a714f22;không đẩy production khi còn các mục này. CONTRACTS/OWNERSHIP là hợp đồng nguồn;docs/WAVE4A_OPERATIONS.md là runbook. Bằng chứng và danh sách file nằm trong docs/evidence/wave4a.

Kiểm tra cached artwork trên Preview05d35a4 PASS sau khi account đã hydrate (server-reward xuất hiện),image.decode hoàn tất và loading badge ẩn. Backend/API/migration không đổi từ dc7d366 đã qua toàn bộ live regressions. CLI hiển thị branch mặc định Supabase là production; ref project này vẫn là loc-staging được user xác nhận, không phải production release.
