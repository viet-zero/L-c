# Biến môi trường theo source Wave 2

## App và triển khai

| Tên chính xác | Source đọc | Cách điền |
|---|---|---|
|SUPABASE_URL|runtime-config.ts|Project URL; server-only, ưu tiên hơn alias|
|SUPABASE_ANON_KEY|runtime-config.ts|Publishable hoặc legacy anon; reject secret/service_role|
|NEXT_PUBLIC_SUPABASE_URL|runtime-config.ts|Alias cũ tùy chọn; không cần nếu cặp server đã có|
|NEXT_PUBLIC_SUPABASE_ANON_KEY|runtime-config.ts|Alias cũ tùy chọn, chỉ public/anon key|
|APP_ORIGIN|runtime-config.ts|Origin ứng dụng chính xác, không path; staging HTTPS|
|LOC_ENVIRONMENT|runtime-config/health/predeploy|development hoặc staging; production hiện bị deployment gate chặn|
|OPENAI_API_KEY|api/fortune/interpret|Tùy chọn, server-only; không có thì dùng lời tĩnh|
|OPENAI_MODEL|api/fortune/interpret|Đi cùng key nếu bật AI, dùng model đã được tài khoản cho phép|
|NODE_ENV|supabase.ts,Festival.tsx|Next.js tự đặt; kiểm soát Secure cookie/SW, không điền tùy tiện|
|VERCEL_ENV|runtime-config/predeploy|Vercel tự đặt; production bị chặn|
|VERCEL_BRANCH_URL|runtime-config|Vercel tự đặt, fallback origin chỉ khi Preview|
|VERCEL_URL|runtime-config|Vercel tự đặt, fallback khi chưa có branch URL|

Không có SUPABASE_SERVICE_ROLE_KEY, database password hoặc SMTP password được app yêu cầu. SMTP đặt trong Supabase Auth, database password/access token chỉ dùng kênh quản trị/CLI. Storage chưa có consumer upload nên không cần biến key riêng.

## Công cụ test

LOC_TEST_ARTIFACTS: thư mục ảnh E2E. LOC_BROWSER_CHANNEL: msedge tại Windows mặc định hoặc chromium trong CI. Các biến nghiệm thu thật: LOC_TEST_ORIGIN, LOC_TEST_PROJECT_REF, LOC_ALLOW_TEST_MUTATIONS, LOC_TEST_EMAIL_A, LOC_TEST_PASSWORD_A, LOC_TEST_EMAIL_B, LOC_TEST_PASSWORD_B. Chỉ dùng account test; không commit .env.local.

`npm run config:check` nạp .env.local nếu tồn tại và chỉ in present/unset cùng lỗi cấu hình. Môi trường hiện tại chưa có các giá trị Supabase/hosting nên validator phải thất bại rõ ràng, không giả trạng thái đã cấu hình. `npm run security:bundle` kiểm tra client static bundle không chứa mẫu secret hoặc giá trị secret server đang nạp.

Vercel Preview dùng cùng tên app vars ở scope Preview; Development có thể trỏ một project riêng hoặc local CLI. Production phải dùng project/key/origin riêng và có nghiệm thu/approval trước khi thay deployment gate. Không dùng staging key cho production.
