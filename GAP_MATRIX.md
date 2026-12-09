# GAP_MATRIX — snapshot Wave1

| Yêu cầu | File | Trạng thái thực / bằng chứng | Còn thiếu | Owner |
|---|---|---|---|---|
| Bảo toàn Git | docs/evidence/worktree-audit.json | 7 worktree Wave0 sạch cùng a714f22; root changes lưu 5 commit chức năng; snapshot 8e4ba6f | Root vẫn có tab đang ghi; cần nhận commit đến sau | Lead |
| 14 ID/2 skin/14 hotspot | contracts/loc.ts; festival/world.ts,WorldMap.tsx | UI dùng registry/hotspots; unit geometry và E2E 14 hoạt động | Tối ưu bố cục nhãn mobile, kiểm tra hotspot hình vẽ thủ công | Map/art |
| Scene registry | festival/scenes.ts,LocationScene.tsx | Typed14 cảnh, ảnh riêng một số cảnh, back/deep-link/loading/error; E2E | Chưa có tranh riêng cho mọi cảnh | Lead/art |
| Fortune/Kinh Dịch | festival/fortune/** | UI gọi engine, sáng tác/chủ đề, 6 hào, journal; 64 tổ hợp có test | Bộ cổ/Tarot draft; nguồn/giấy phép; AI thật chưa cấu hình | Activities |
| Fishing/15 cá | fishing/** | Engine/adapter/catalog/atlas đi vào UI; E2E miss/catch/keep/release/journal | Online item gift chưa kết nối | Activities/wallet |
| Ritual/Bé Mùi/Thần Tài | Activity.tsx,ritual/**,MotionAction.tsx | UI dùng engines,5 offerings,care/restore; sensor denied fallback E2E | Motion thật iPhone/Android, giảm emoji trang trí còn lại | Activities/art |
| Event config | festival-games/**,api/events | Server clock no-store; offline trạng thái rõ; unit boundary | Admin config/rollout chưa có | Activities/Tab7 |
| Asset atlas | AtlasSprite.tsx,asset-manifest.json | 4 atlas dùng trong UI; hồ đêm; ảnh screenshot thật | Clearance asset cũ, xem chất lượng atlas, BGM | Map/art |
| Wallet migration | migrations001..004 | PGlite apply cả4; transfer/retry/RLS/nonce authority/audit/outbox có test | Supabase thật, đồng thời nhiều kết nối, Auth/UI tài khoản và hai thiết bị | Wallet |
| Auth/wallet APIs | src/lib,srс/app/api/auth,profile,wallet | Build gồm route; E2E unauthorized401/cross-origin403 | UI chưa nối, provider thật/chuyển100 online chưa nghiệm thu | Wallet |
| Social/shop/admin | integration/pending/tab7 | Bảo lưu draft; trùng bảng với account003, không apply chung | Chọn schema canonical, sửa adapters, thêm UI/test | Tab7/lead |
| Progress/offline | progress.ts,public/sw.js | Validate saves; cache tranh/atlas/static; E2E giữ progress đổi skin/reload/offline | Chưa xác nhận PWA real-device; SW tương lai cần tái audit khi root chứa dữ liệu private | QA |
| Kiểm tra | tests/**,docs/evidence/*.log | Typecheck/lint/unit/database/build/E2E được chạy; xem log cuối | Real-device, Supabase/project hosting chưa có | QA |
| Environment | environment.ts,Festival.tsx | Auto theo thiết bị và resume,4 mốc,manual,persist,reduced/save power | Blend liên tục và timezone tùy chỉnh chưa có | Lead |
| Release | docs/RELEASE_CHECKLIST.md | Có snapshot có thể chơi guest; chưa phải phát hành production | Hosting/quyền triển khai, asset clearance và các blocker online | Lead/user |
