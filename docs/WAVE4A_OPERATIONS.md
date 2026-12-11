# Wave 4A — vận hành staging và khôi phục

Môi trường duy nhất được phép: Supabase `btglolctzfhcuaaqugfj` và Vercel Preview `viet-zero/loc-staging`. Không dùng quy trình này để ghi vào production hoặc phục hồi đè lên staging.

## SMTP và tài khoản quản trị

Người quản lý đang cấu hình Brevo SMTP trên Supabase. Giữ email confirmation, secure password change và redirect allowlist hiện hành. Điền host/port/user/password/sender theo dashboard Brevo vào Authentication → Email → SMTP Settings; không điền SMTP credential vào Vercel hoặc frontend. Xác minh sender/domain trong Brevo trước thử gửi. Host `smtp-relay.brevo.com`, port587 STARTTLS (hoặc465 SSL/TLS); username là SMTP login hiển thị trong Brevo, password là SMTP key, không phải API key. Xem [hướng dẫn Brevo–Supabase](https://developers.brevo.com/docs/supabase-smtp-integration). [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

Sau khi operator báo đã lưu SMTP: kiểm metadata không lộ credential; áp hai template xác nhận/recovery đã review, giữ `.SiteURL` canonical và TokenHash callback; dùng email do operator kiểm soát để đăng ký, nhận thư, mở link, đăng nhập, yêu cầu recovery, đổi mật khẩu rồi thử link hết hạn/replay. Ghi kết quả theo từng bước; operator-confirmed QA và HTTP 200 của yêu cầu gửi mail không chứng minh delivery.

Email admin do user chỉ định chỉ lưu trong `.env.local` qua `LOC_ADMIN_EMAIL`, không đưa vào Git. Hiện không có Auth user khớp email đó. Cần đăng ký và xác nhận email, đăng nhập một lần để bootstrap profile, rồi lead đọc Auth UUID và xác minh email/confirmed/profile trước grant. Không dùng public ID 8 số làm Auth UUID. Không tự xác nhận email thay người dùng.

Operator dùng `supabase/operations/admin.sql` với psql variables `admin_uuid`, `admin_email`, `admin_action=grant|revoke`. Script abort nếu identity/email confirmation/profile sai, thực hiện transaction và ghi membership.grant/revoke khi có thay đổi; gọi lặp không tạo thêm audit. `actor_id` là target profile; `details.operatorDbRole` ghi database operator, không giả rằng target tự cấp quyền. Không có endpoint client để grant. Thử HTTP nonadmin403, admin draft/publish, revoke rồi cùng session phải403; audit/content phải còn. Kiểm thử positive trên bản sao PostgreSQL cô lập được ghi riêng với kiểm thử cloud.

## Backup logic được bảo vệ

Nguồn: [Supabase backup guide](https://supabase.com/docs/guides/platform/backups), [CLI backup/restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore). Database backup không chứa bytes của Storage objects. Auth/SMTP settings, API keys và dịch vụ Auth/Storage phải được cấu hình riêng khi phục hồi sang project khác.

Công cụ Windows cục bộ: PostgreSQL17.12 từ [EDB binaries](https://www.enterprisedb.com/download-postgresql-binaries), SHA-256 archive `a8cc32b7b87f849fe02f53a07a08f5f3fea1941bd607d347f1454e0502806a08`. Không cài system service. Chỉ giải nén vào `test-results/pg-tools` bị Git bỏ qua; đối chiếu checksum chính thức trước chạy.

Chạy từ checkout lead đã link đúng ref:

```powershell
$env:LOC_APPROVE_RESTORE_SOURCE='btglolctzfhcuaaqugfj'
$env:LOC_PG_BIN=(Join-Path (Get-Location) 'test-results/pg-tools/pgsql/bin')
node scripts/db-recovery-rehearsal.mjs
Remove-Item Env:LOC_APPROVE_RESTORE_SOURCE
```

Script chỉ đọc business rows tại nguồn; CLI khởi tạo login database ngắn hạn để pg_dump. Không in/lưu password nguồn. Source dùng TLS và repeatable-read exported snapshot chung cho dump và fingerprint. Scope `public,auth,storage,supabase_migrations`; giữ policies/grants/triggers, không dump role passwords. Chỉ dùng schema app đã review khi restore, không chạy dump nhận từ bên không tin cậy.

Archive được mã hóa AES-256-GCM, khóa được Windows DPAPI CurrentUser bảo vệ; thư mục private bỏ inheritance và chỉ cấp owner hiện hành. Bản dump plaintext tạm bị xóa trong finally. Encrypted archive, key DPAPI và cluster bản sao nằm trong `test-results/db-recovery/<UUID>`; không commit hoặc upload. DPAPI gắn với Windows profile hiện tại: đây là backup phục vụ diễn tập tại máy này, chưa phải chứng minh khả năng khôi phục trên máy/địa điểm khác. Muốn backup off-site độc lập phải dùng key/passphrase lưu ở vault do operator quản lý và thực hành restore trên host khác; không tự mua dịch vụ.

## Restore cô lập và nghiệm thu

Đích do script tạo mới, chỉ listen `127.0.0.1`, cổng ngẫu nhiên, SCRAM password ngẫu nhiên; không nhận remote URL làm đích. Không drop/reset/truncate database nguồn hay database có sẵn. Mỗi lượt có thư mục mới, cluster dừng trong finally và giữ dữ liệu để review.

Giải mã archive thực, pg_restore trong một transaction, so khớp count/fingerprint từng bảng với snapshot nguồn trước khi thử mutation cục bộ. Kiểm RLS và wallet grants. Dùng QA đã có trong bản sao để thử deny → grant → private draft → publish → revoke → deny, giữ audit. Không grant QA trên staging. Bằng chứng công khai chỉ gồm count/hash/status; dump, email/password, cookie/token và log thô ở local private.

Restore PostgreSQL này không khởi chạy Supabase Auth/Storage service và không chứng minh login Auth sau phục hồi, SMTP delivery, Storage object recovery hoặc khả năng chuyển sang project Supabase khác. Những bước đó cần isolated Supabase stack/project đã được operator cho phép; không chạy restore trên ref staging đang dùng.

## Rollback và phát hành

Trước migration: ghi SHA nguồn, hash migration, catalog/grants hiện hành, dry-run và backup; chỉ apply file mới với prefix lead đã cấp, không sửa migration đã áp. Rollback app chỉ đổi alias Preview giữa deployment READY đúng project/branch, giữ APP_ORIGIN/redirect URL, rồi smoke thật. Không dùng promote/rollback mặc định có thể nhắm production. Sửa DB bằng migration bổ sung; không chạy down SQL phá dữ liệu. Nếu cần DR, restore vào project/cluster mới, kiểm dữ liệu/RLS/Auth trước khi operator duyệt chuyển kết nối.

`main` và production guard giữ nguyên cho tới khi SMTP, designated admin, security, Tab B/C/D regression và checklist phát hành đạt. Không coi build thành công hoặc restore SQL đơn lẻ là nghiệm thu toàn bộ online.

## Liên kết checkout cho kiểm thử Vercel

Runner cần `.vercel/project.json` trỏ đúng project trước khi tạo bypass; nếu thiếu thì dừng trước mọi test mutation. Chạy `npx --yes vercel@68.9.0 link --yes --scope viet-zero --project loc-staging` trong checkout lead. CLI có thể cập nhật OIDC token trong `.env.local` bị Git bỏ qua; kiểm các biến QA còn đủ, không in token hoặc pull production env. Wrapper tạo và thu hồi bypass trong cùng execution, không tắt SSO.
