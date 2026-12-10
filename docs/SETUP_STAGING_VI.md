# Tạo LỘC staging: Supabase + Vercel

Trạng thái hiện tại: Supabase btglolctzfhcuaaqugfj đã link,8 migration+seed đã áp;3bài external API/browser/concurrency PASS. Xem SUPABASE_LIVE_HANDOFF.md. Hướng dẫn tạo project bên dưới dùng khi thiết lập môi trường riêng.

## 1. Tạo tài khoản và project Supabase

1. Mở [Supabase Dashboard](https://supabase.com/dashboard), đăng ký/đăng nhập bằng GitHub hoặc email bạn kiểm soát.
2. Tạo organization nếu được yêu cầu. Chọn **New project**, đặt tên **loc-staging**; chọn region phù hợp. Chọn gói và kiểm tra chi phí trong dashboard theo nhu cầu của bạn.
3. Tạo mật khẩu database mạnh và lưu trong trình quản lý mật khẩu. Không gửi qua chat, không ghi vào repo. Đợi project sẵn sàng.
4. Ghi lại **Project ref** từ Settings/General hoặc URL dashboard dạng `/project/<project-ref>`. Ref là mã định danh project, khác tên `loc-staging`.
5. Trong **Connect / API Keys**, lấy **Project URL** và **Publishable key** (`sb_publishable_...`). Nếu project dùng bộ khóa cũ, dùng `anon` key. Các giá trị được điền trực tiếp ở bước 2 bên dưới. Không chọn `secret` hoặc `service_role` cho app này. [Tài liệu API keys](https://supabase.com/docs/guides/getting-started/api-keys).

## 2. Điền biến tại máy, không gửi key qua chat

Mở đúng worktree:

```powershell
cd 'C:\Users\MyLaptop\.codex\worktrees\loc-v3-wave2-online\app_tet'
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Mở `.env.local` bằng editor và điền:

```dotenv
LOC_ENVIRONMENT=development
APP_ORIGIN=http://localhost:3200
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_<điền_trực_tiếp>
```

`<...>` phải thay bằng giá trị thật trực tiếp trong editor. Không dán nội dung `.env.local` vào chat/log. File này được Git bỏ qua. `SUPABASE_PUBLISHABLE_KEY` là tên chính; alias Vercel `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` cũng được source nhận. Key publishable gửi qua header apikey; Bearer chỉ chứa access JWT của người đăng nhập.

```powershell
npm run config:check
npm run dev -- --port 3200
```

`config:check` chỉ in tên biến, trạng thái present/unset và mã lỗi cấu hình; không in giá trị key. Chỉ khởi chạy server nếu lượt server đang rảnh (`npm run resources:status`). Tài khoản chưa dùng được trước khi schema và email đã cấu hình.

Các alias `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`, `SUPABASE_ANON_KEY` và hai alias cũ `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` vẫn được hỗ trợ; ưu tiên dùng cặp server ở trên và không khai báo hai cặp khác nhau. App hiện gọi Supabase qua server route.

## 3. Áp migration lên project thử nghiệm

Có thể kết nối Supabase trong Codex để mình đọc project/ref rồi áp migration sau khi xác nhận đúng project staging. Bạn chỉ cần thông báo project ref và rằng project đã tạo; không cung cấp secret qua chat.

Nếu tự dùng CLI, tại worktree trên:

```powershell
npx --yes supabase@3.6.0 login
npx --yes supabase@3.6.0 link --project-ref btglolctzfhcuaaqugfj
npx --yes supabase@3.6.0 migration list --remote=btglolctzfhcuaaqugfj
npx --yes supabase@3.6.0 db query --remote=btglolctzfhcuaaqugfj --read-only --file supabase/audit/catalog.sql
npx --yes supabase@3.6.0 db push --remote=btglolctzfhcuaaqugfj --skip-vault --dry-run
```

Kiểm tra project/ref trong dashboard trước bước ghi. Trên project mới, danh sách pending phải gồm migrations `001` đến `005` ngày 20261209, `202612100001_shared_ai_limits.sql`, rồi `202612100006_online_hardening.sql`. Sau khi đúng target:

```powershell
npx --yes supabase@3.6.0 db push --remote=btglolctzfhcuaaqugfj --skip-vault --include-seed --yes
```

CLI có thể yêu cầu mật khẩu/token: nhập trực tiếp vào prompt/credential store, không đặt chúng trong câu lệnh đã lưu. Không dùng `db reset`, không đổi target sang database khác. Nếu migration đã tồn tại hoặc checksum/lịch sử không khớp, dừng và đối chiếu thay vì chạy lại SQL hoặc sửa migration cũ. [Quản lý môi trường](https://supabase.com/docs/guides/deployment/managing-environments).

`supabase/seed.sql` là bộ quẻ sáng tác công khai tùy chọn; app hiện có nội dung đi kèm. Supabase Storage được bật trong cấu hình development; source hiện chưa có luồng upload ảnh hoặc bucket Storage dành cho người chơi, vì vậy chưa cần mở bucket public hay đưa service key vào app.

## 4. Bật Auth, email xác nhận và khôi phục

Trong Supabase **Authentication**:

1. Bật đăng ký bằng Email và **Confirm email**. Đặt yêu cầu mật khẩu ít nhất 8 ký tự.
2. Staging hiện dùng Site URL `https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app`; thêm đúng URL này với `/auth/callback` và `/auth/callback?type=recovery` vào Redirect URLs. APP_ORIGIN phải trùng origin này; không dùng URL deployment ngẫu nhiên để đăng nhập nếu chưa đưa vào cấu hình. Với local, đặt Site URL `http://localhost:3200`; thêm Redirect URL `http://localhost:3200/auth/callback` và `http://localhost:3200/auth/callback?type=recovery`.
3. Trong **Email Templates**, lấy nội dung `supabase/templates/confirmation.html` cho Confirm signup và `supabase/templates/recovery.html` cho Reset password. Liên kết dùng `TokenHash` và đi qua `/auth/callback` để server lưu cookie phiên. [Tài liệu email templates](https://supabase.com/docs/guides/auth/auth-email-templates).
4. Bật **Custom SMTP** bằng tài khoản nhà cung cấp email bạn chọn. Điền trực tiếp trong Supabase: host, port, username, password, sender email và sender name. Xác minh domain/người gửi và cấu hình DNS theo hướng dẫn của chính nhà cung cấp. Các thông tin này không phải biến môi trường của Next.js.
5. Tắt tracking/rewrite liên kết của nhà cung cấp SMTP cho email xác thực nếu tính năng đó làm đổi link. Gửi thử tới địa chỉ bạn kiểm soát và kiểm tra mail xác nhận/recovery đến được.

SMTP mặc định của Supabase dùng cho thử nghiệm có giới hạn; không xem đó là cấu hình gửi mail đã nghiệm thu. [Hướng dẫn Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

## 5. Tạo Vercel project và nối GitHub

1. Mở [Vercel](https://vercel.com), đăng ký/đăng nhập bằng GitHub. Cho phép Vercel truy cập repository `viet-zero/L-c`.
2. Để tạo project mà chưa chạy production deployment, có thể dùng CLI tại worktree:

```powershell
npx vercel login
npx vercel project add loc-staging
npx vercel link --project loc-staging
```

Chọn đúng tài khoản/team khi CLI hỏi. Sau đó trong project **Settings → Git**, kết nối `viet-zero/L-c`. Chọn framework Next.js, root directory là root repo, Node.js 24.x. Repo có `vercel.json`: install `npm ci`, build `npm run predeploy && npm run build`.

3. Trong **Settings → Environment Variables**, chọn scope **Preview** và thêm trực tiếp:

| Biến | Giá trị |
|---|---|
| `LOC_ENVIRONMENT` | `staging` |
| `SUPABASE_URL` | URL project Supabase `loc-staging` |
| `SUPABASE_ANON_KEY` | Publishable/anon key của cùng project |
| `APP_ORIGIN` | URL HTTPS staging cố định, sau khi biết URL thật |

Lần Preview đầu có thể để `APP_ORIGIN` trống nếu Vercel bật **Automatically expose System Environment Variables**. App chỉ ở Preview sẽ lấy `VERCEL_BRANCH_URL`, hoặc `VERCEL_URL` khi chưa có branch alias. Khi có URL thật, đặt `APP_ORIGIN` bằng URL bạn sẽ dùng và redeploy. Dùng đúng URL đó khi đăng nhập để Origin/CSRF khớp. [Biến hệ thống Vercel](https://vercel.com/docs/environment-variables/system-environment-variables).

4. Chọn branch `loc/wave2-online` để tạo **Preview** hoặc chạy tại worktree đã link:

```powershell
npx vercel deploy
```

Không thêm `--prod`, không promote deployment. Guard hiện tại chủ động từ chối `VERCEL_ENV=production`, kể cả project được đặt tên staging. Nếu import wizard tự chạy Production lần đầu, guard sẽ chặn; dùng luồng Preview trên. [Vercel CLI](https://vercel.com/docs/cli/deploy), [kết nối GitHub](https://vercel.com/docs/git/vercel-for-github).

5. Sau Preview đầu, trong Supabase đổi Site URL sang đúng `APP_ORIGIN` HTTPS staging, thêm callback và callback recovery của origin đó vào Redirect URLs. Giữ localhost trong allowlist khi còn thử local. Link email mới sẽ dùng Site URL staging. Không dùng wildcard toàn bộ `*.vercel.app`.
6. Mở `/api/health` trên Preview: `configured-unverified` chỉ nghĩa cấu hình hợp lệ, chưa chứng minh Auth/database hoạt động. Nếu Vercel bật Deployment Protection, chỉ cấp quyền cho người thử; chỉ khi chạy harness HTTP từ máy mới cần dùng bypass token trong secret settings riêng, không công khai project.

## 6. Tạo hai tài khoản test và nghiệm thu dịch vụ thật

Dùng hai email bạn kiểm soát. Đăng ký từ UI, xác nhận email, đăng nhập A và B ở hai cửa sổ/private profile khác nhau. Thử recovery email và password mới; sau đó kiểm tra refresh, logout, tiến độ, ví, QR, bạn bè, quà, shop và admin theo `WAVE2_ACCEPTANCE.md`.

Bài `npm run test:online` dùng các biến `LOC_TEST_*` đã chú thích trong `.env.example`. Chỉ điền vào file local/secret store. `LOC_ALLOW_TEST_MUTATIONS` phải bằng ref project staging; đây là quyền cho bài test chuyển Xu và thao tác trên các tài khoản test. Không chạy bài này trên tài khoản có dữ liệu cần giữ nguyên. Log chỉ ghi trạng thái test, không ghi token/mật khẩu. Các chuyển thử có biên nhận và bút toán; không xóa lịch sử sau test.

Chỉ gửi lại trong chat: project ref, URL Preview, tên team/project Vercel và bước đang gặp lỗi (mã lỗi đã bỏ secret). Mật khẩu/key/SMTP password tiếp tục ở editor hoặc dashboard.

## 7. Admin và rollback

Chỉ người quản lý database xác minh đúng Auth UUID/email đã confirm rồi mới cấp `loc_admins` qua SQL/connector, theo `supabase/operations/admin.sql`. Không có endpoint tự phong admin. Kiểm tra tài khoản B không thể dùng API admin. Thu hồi quyền phải có hiệu lực ngay, kể cả khi người đó đã ghi audit/content.

Rollback app bằng Preview deployment trước trong Vercel; giữ nguyên database. Migration là forward-only, sửa lỗi schema bằng migration mới. Không rollback bằng reset/drop database. Khi chuẩn bị production sau này, cần project riêng, backup/restore rehearsal, nghiệm thu online có bằng chứng và chấp thuận release mới.

## Trạng thái cần người quản lý hoàn tất

Supabase CLI phải báo đăng nhập thành công và projects list phải thấy loc-staging. Chưa apply cloud migration khi CLI còn thiếu token. Sau migration, tạo hai tài khoản thử nghiệm đã xác nhận email mà bạn kiểm soát; điền LOC_TEST_EMAIL_A, LOC_TEST_PASSWORD_A, LOC_TEST_EMAIL_B, LOC_TEST_PASSWORD_B trực tiếp vào .env.local. Không gửi qua chat. Người được cấp admin cần được chỉ định bằng Auth UUID, không phải ID8 số.

Preview hiện yêu cầu đăng nhập Vercel. Bài test API nhận LOC_TEST_PROTECTION_BYPASS tùy chọn từ local env; chỉ dùng một automation bypass cho lượt test và thu hồi sau đó. Người mở trình duyệt thường đăng nhập Vercel trước rồi mới thử Auth của game. SMTP/domain gửi chưa được xác minh; tài khoản do operator xác nhận để test không thay thế nghiệm thu email signup/recovery.

## Cập nhật sau kết nối thật

Auth URL/min password/security đã được cấu hình bằng `deploy/staging/supabase/config.toml`. Chỉ diff/push scope này với --remote=btglolctzfhcuaaqugfj --workdir deploy/staging, không dùng config local có Site URL localhost để push cloud. Local SMTP section dùng [local_smtp] theo [CLI v3 migration guide](https://supabase.com/docs/guides/local-development/cli/migrating-to-v3).

Provider hiện chặn sửa template khi Free/default sender. Cấu hình Custom SMTP trực tiếp tại https://supabase.com/dashboard/project/btglolctzfhcuaaqugfj/auth/smtp: host/port/user/password, sender email/name và DNS/domain đã xác minh. Sau đó áp canonical templates ở supabase/templates qua dashboard và thử email thật. Không tắt email confirmation để vượt bước này. QA operator-confirmed đã chạy không thay thế nghiệm thu thư.

Hai QA đã được user cho phép tạo; credentials ở .env.local, không copy vào Git/chat. Chạy `powershell -File scripts/test-staging-vercel.ps1 -BrowserOnly` hoặc -ConcurrencyOnly để kiểm không tiêu xu mua hàng. Full suite mua/tặng thật và cần A>=101; A hiện70sau hai lượt mua35 Xu. Giữ ledger, không top-up bằng SQL.
