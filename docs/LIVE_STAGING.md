# Live staging — trạng thái hiện hành

2026-12-10: Supabase `btglolctzfhcuaaqugfj` đã link và áp8 migration+seed. Auth và Data API thật đã nối với Vercel Preview. Hai tài khoản QA đã được tạo theo xác nhận riêng và hoàn tất4 bài external: API/economy/RLS/refresh, browser HTTPS, race khác key chống overdraft và guest public-profile consent.

Nguồn sự thật hiện tại: [bàn giao Supabase](SUPABASE_LIVE_HANDOFF.md), [ma trận](WAVE2_ACCEPTANCE.md), [bằng chứng](evidence/supabase-live/). Bằng chứng `evidence/staging-live` giữ nguyên mốc trước migration, không phải trạng thái cloud hiện tại.

Preview: https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app. Production target `loc-staging.vercel.app` vẫn là deployment main cũa714f22; lượt này chỉ cập nhật nhánh Preview. GitHub tự tạo Preview; branch domain binding đã sửa. Push142d654 tự cập nhật canonical alias đúng SHA/READY và browser thật chạy lại PASS; xem vercel-autodeploy-verification.json.

SMTP/email xác nhận/recovery thật, positive admin được chỉ định, máy vật lý và DB rollback rehearsal chưa nghiệm thu. Chưa phát hành production. Bypass tạm luôn thu hồi; key/password không nằm trong Git, log hoặc frontend bundle.
