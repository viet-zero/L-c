> Historical Wave2 evidence. Current Wave4A state: [HANDOFF](../HANDOFF.md), [readiness](../RELEASE_READINESS.md), [live staging](LIVE_STAGING.md). New verifier is active and tested; old503 claims below describe the prior snapshot.

# LỘC Wave2 — Supabase thật, 2026-12-10

Staging được phép: `viet-zero/loc-staging`, ref `btglolctzfhcuaaqugfj`. Preview: https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app (có Vercel Authentication). Chưa phát hành production.

## Đã thực hiện và kiểm thử thật

- CLI đã đăng nhập, link đúng ref. Catalog trước migration không có LOC table/function và lịch sử trống. Đã review hash, dry-run rồi áp7migration+seed; tiếp tục áp `202612100007_rpc_security_and_volatility.sql`. Tổng8 migration đồng bộ. Dry-run cuối: không còn migration/seed chờ.
- 26 bảng đều bật RLS,38 function,17 policy,6 trigger. Anon không SELECT ví; authenticated không UPDATE ví hoặc EXECUTE client reward.007 thu hồi quyền RPC trên4 trigger và sửa volatility merge progress thành STABLE; lint SQL remote cuối không có warning/error.
- Publishable Key mới dùng header apikey, không giả làm Bearer JWT. Auth settings/catalog/6 quẻ public trả200,4vật phẩm; direct anon wallet trả401/42501. Cấu hình local hợp lệ; không đưa service key vào app.
- Đã cấu hình Site URL,4 redirect URL cụ thể, min password8, secure password change bằng cấu hình Auth tối thiểu ở `deploy/staging/supabase/config.toml`. Diff sau push không còn thay đổi declared. Các thiết lập MFA/rate limit/Storage khác được giữ nguyên.
- Theo xác nhận riêng của user, tạo2Auth QA có metadata đánh dấu, địa chỉ reserved `loc.invalid`, operator-confirmed, không gửi email, không cấp admin. Key quản trị chỉ đi qua stdin/memory; password chỉ ở `.env.local` bị Git bỏ qua. Journal khôi phục sau thành công đã bỏ password. Không tạo thêm account khi biến test đã có.
- API thật PASS: login/session/logout, refresh từ refresh-cookie khi bỏ access-cookie; A không đọc ví B, không sửa ví trực tiếp; chuyển 100+1 Xu rồi hoàn lại 101 Xu, replay cùng key,2 request đồng thời cùng key, daily chỉ một lần, import guest bỏ coins, mua/tặng vật phẩm replay, bạn bè và admin deny.
- Test race riêng PASS:2key khác nhau cùng chuyển toàn bộ số dư A; đúng1 thành công,1 insufficient; ví không âm; replay khi A=0 trả receipt cũ; payload conflict bị409. Refund qua API trả đúng số dư ban đầu; giữ ledger/audit.
- Edge HTTPS PASS: đăng nhập A bằng form, ví/lịch sử/QR thật; logout khôi phục guest120; đăng nhập B không mang chữ của A; shop có4 item thật; không có JavaScript runtime error. Ảnh tại `evidence/supabase-live/online-*.png`. Camera QR chưa được kiểm trên thiết bị vật lý.
- Mỗi lượt test dùng bypass Vercel tạm và thu hồi trong finally; không ghi token vào env file/Git. `scripts/test-staging-vercel.ps1` redacts log trước khi hiển thị, kiểm đúng provider trước các thao tác test. Không tắt Vercel Authentication.

## Các kiểm tra cục bộ

Typecheck/lint,37 unit,4 SQL và production build/client bundle scan PASS. E2E local đã chơi14 hoạt động,2 map,giữ tiến độ,ngày đêm,offline và responsive; UI nguồn không thay đổi trong lượt kết nối cloud này. Đây không phải kết quả trên điện thoại vật lý. Browser online dùng SW block để quan sát HTTP thật; offline/SW trên Preview có bảo vệ chưa được nghiệm thu như trên thiết bị thật.

## Security Advisor còn lại

4 trigger đã hết quyền gọi trực tiếp. Còn1 anon SECURITY DEFINER là public-profile có consent/privacy filter;29 authenticated RPC dùng auth.uid và kiểm quyền để giao dịch nguyên tử. Đây là API có chủ đích, không thu hồi để chỉ làm sạch cảnh báo.11 bảng RLS không policy là private backing tables cho RPC; không thêm policy rộng.

Leaked-password protection hiện disabled; tính năng này cần Pro theo [tài liệu Supabase](https://supabase.com/docs/guides/auth/password-security). Không đổi gói. Không coi report Advisor là tất cả đã sạch hoặc production đã nghiệm thu.

## Blocker thật và phần chưa kiểm

Supabase trả entitlement_required khi sửa mẫu mail trên Free/default sender. Lần push đó thất bại; sau đó chỉ push4 thuộc tính Auth được hỗ trợ và kiểm diff. Cần Custom SMTP/provider/domain gửi do người quản lý cấu hình trực tiếp ở dashboard, sau đó áp template TokenHash chuẩn và test signup/confirmation/recovery bằng email thật. QA operator-confirmed không chứng minh email delivery. [Hướng dẫn SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

Chưa có Auth UUID người cần admin, nên không grant ai. Positive admin/publish/revoke trên dịch vụ thật, email recovery, camera/motion/keyboard/Safari trên máy thật và DB backup/restore rehearsal còn chờ. Trusted gameplay reward verifier chưa có; endpoint client claim vẫn503, không giả thưởng. Storage chưa có upload consumer, không mở bucket public.

## Tái chạy và tích hợp

`scripts/test-staging-vercel.ps1` chạy API+browser với bypass tạm; `-BrowserOnly` chỉ UI, `-ConcurrencyOnly` chạy race và refund. Bài API tổng thể mua/tặng thật, tiêu35 Xu mỗi lượt và cần A>=101 trước khi chuyển100. Hai lượt đã chạy, A còn70 Xu; không tự mint/top-up bằng SQL. Muốn chạy lại phải dùng tài khoản test đủ số dư hoặc chuyển hợp lệ từ QA khác. Không xóa lịch sử test.

Root và các branch cũ được bảo toàn. Audit lịch sử có14checkout; audit cuối có15checkout đăng ký sau khi thêm3follow-up. Hai checkout loc-v3-map/loc-v3-wallet không còn đăng ký, nhưng branch head vẫn a714f22 và audit trước đó sạch; lead không xóa checkout. Source tích hợp ở branch `loc/wave2-online`; các worktree cũ phải nhận baseline mới qua review, không reset hoặc chép đè. Lead giữ lockfile/shared shell/config/migrations. Migration tiếp theo008. Xem OWNERSHIP.md, GAP_MATRIX.md và RELEASE_READINESS.md. CLI gọi main branch của project là production trong metadata; ref này đã được user xác nhận là staging, không phải project production khác.

Đã kiểm direct anon public-profile RPC trên QA private: bị profile_private, không trả dữ liệu. Health Advisor complete không có issue warning; Vercel request log15 phút chỉ có503ở /api/rewards/claim đúng fail-closed, không thấy5xxngoài đường này trong cửa sổ được truy vấn.

Route public-profile đã sửa fallback Bearer legacy; unit37 và external guest-public-profile PASS trên source4067d7b. Test chỉ tạm công khai QA B được định danh bằng Auth UUID, kiểm không email/UUID, rồi khôi phục private trong finally. Bốn bài external hiện PASS. -PublicProfileOnly chỉ chạy kiểm tra này; wrapper từ chối thiếu QA env trước khi tạo bypass.

## Rollback Preview đã diễn tập

Alias Preview được chuyển từ deployment03a60b0 sang4067d7b, kiểm ID định tuyến rồi khôi phục03a60b0 trong finally. Hai bản có runtime source/dependencies giống nhau;4067đã qua các kiểm thử thật. Không đổi alias production/main, không mutate DB. Bằng chứng preview-rollback-drill.json. Lượt drill kiểm control-plane routing, không chạy giao dịch protected app trong khoảng chuyển alias; DB backup/restore vẫn chưa diễn tập.

Git automation audit: project có createDeployments=disabled và disableRepositoryDispatchEvents=true; đã đổi thành enabled/false theo yêu cầu GitHub auto deployment. Đã thêm guard ở project Build Command để chặn VERCEL_ENV=production ngay cả với nhánh cũ không có guard trong repo. Repo vercel.json vẫn dùng predeploy guard. Sau rollback, alias được đưa tới commit mới nhất; Git push142d654 đã tự cập nhật alias, không cần alias set thủ công. Không đổi main alias hoặc đọc production secret.

Preview domain đã được đăng ký trong project với gitBranch=loc/wave2-online, verified=true; đây là binding riêng cho Preview, không đổi domain main. Binding giúp Git Integration gán URL ổn định theo nhánh thay vì chỉ giữ alias set thủ công. Bằng chứng vercel-preview-domain-binding.json và vercel-autodeploy-verification.json: push142d654 tạo READY Preview dpl_4a5NtW6RzAeqLskfqvvnPo2Hy51h, canonical alias tự trỏ cùng ID. Đã chạy lại Edge HTTPS trên URL này: PASS, bypass thu hồi trong finally. Không phát sinh giao dịch kinh tế mới ở lượt browser.
