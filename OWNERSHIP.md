# OWNERSHIP — Wave 2

Lead Wave2 tích hợp tại worktree `C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave2-online/app_tet`, branch `loc/wave2-online`. Không ghi ngược cả thư mục vào root có thay đổi. Các worktree Wave0/Wave1 được giữ nguyên; phải nhận commit và review trước khi chuyển nền.

| Nhóm | Ownership |
|---|---|
| Lead integration | CONTRACTS/OWNERSHIP/GAP_MATRIX/BASELINE, route shell Festival/Activity/LocationScene, package và lockfile, next.config/vercel/CI, scripts vận hành, migration prefix và release |
| Auth/wallet tiếp theo | src/lib/supabase.ts, runtime-config.ts, api/auth, auth/callback, api/profile/progress/wallet, AccountPanel; thay đổi qua lead trong lượt Wave2 hiện tại |
| Social/admin tiếp theo | app/community, app/home, app/admin, API friends/social/shop/inventory/gifts/admin; dùng schema003/005/006/007, không tạo bảng tương đương song song |
| Activity/map/art | festival/fortune/fishing/ritual/festival-games, WorldMap/MapActors, assets và module CSS riêng; shared world/content/scenes/CSS gửi patch cho lead |
| QA | tests, docs/evidence; không sửa source production nếu chưa điều phối |

Đã tích hợp commit nội dung/audio `9a35f9d` bằng cherry-pick có giải quyết xung đột; snapshot art/UI/QA từ root ngày2026-12-10 chỉ được nhận sau review. Root và các worktree khác giữ nguyên. Migration AI `202612100001` thuộc gói nội dung và được xét trong chuỗi trước006.

Lead đã áp007security/volatility, giữ prefix tiếp theo `202612100008_*`; không sửa bất kỳ migration đã áp. SMTP/provider secret không nằm trong ownership Git; người quản lý project cấu hình trực tiếp dashboard. Không cấp admin khi chưa xác minh Auth UUID/email.

Lead giữ deploy/staging/supabase/config.toml, scripts/setup-staging-qa.mjs, scripts/test-staging-vercel.ps1 và test runner/package. Auth/mail tab chỉ routes api/auth, auth/callback, canonical templates và docs mail; AccountPanel/shared supabase.ts thay qua lead. Admin tab chỉ app/admin và api/admin; QA chỉ tests/online-*.mjs và docs/evidence. Không thao tác SMTP secret/admin membership nếu thiếu identity hoặc provider.

## Worktree follow-up từ bản tích hợp này

| Nhánh | Checkout | Ownership riêng |
|---|---|---|
| codex/wave2-mail | C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave2-mail/app_tet | src/app/api/auth/**,src/app/auth/callback/**,supabase/templates/**,docs/mail-* |
| codex/wave2-admin | C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave2-admin/app_tet | src/app/admin/**,src/app/api/admin/**,docs/admin-* |
| codex/wave2-qa | C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave2-qa/app_tet | tests/online-*.mjs,tests/browser.test.mjs,docs/evidence/wave2-next/** |

Các checkout đã được tạo từ baseline03a60b0; được fast-forward tới báo cáo bàn giao mới khi sạch. Không copy .env.local hoặc credential từ checkout lead. Cài dependencies trước khi đọc guide Next.js trong node_modules; đọc 00_MASTER/CONTRACTS/OWNERSHIP trước code. Không tự merge worktree cũ hoặc sửa shared shell/lib/lockfile/migration. Cloud mutation, SMTP secret, admin grant vẫn qua lead/operator và identity được user chỉ định.

## Wave4A ownership — 2026-12-11

Lead tích hợp tại `codex/wave4a-integration`, checkout `C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave4a-integration/app_tet`; nhận commit đã review rồi fast-forward nhánh online khi sạch. Main chưa được phép cập nhật khi chưa đạt release checklist.

| Tab | Nhánh/worktree | Phạm vi bàn giao |
|---|---|---|
| A lead | codex/wave4a-integration / loc-v3-wave4a-integration/app_tet | scripts vận hành/test wrapper, supabase/operations, env/deploy/lockfile, docs/GAP/readiness/HANDOFF, migration apply và staging |
| B gameplay | codex/wave4b-gameplay-rewards / wave4b/app_tet | activity action/reward routes, useServerReward, Activity/fishing và gameplay verifier migration202612110001; shared Festival/LocationScene/contracts/lib/runner qua lead review |
| C fortune | codex/wave4c / wave4c/app_tet | fortune UI/journal/API, migration202612110002, fortune tests; AccountPanel session event và auth-economy/browser tests qua lead review |
| D QA | bàn giao docs/HANDOFF_WAVE4D.md trên nhánh riêng | report/evidence độc lập; không sửa source hoặc mutate cloud |

Không tab nào tự apply migration, grant admin, đọc/ghi SMTP secret hoặc đổi target production. Lead dùng202612110003 cho metadata vật phẩm đã sở hữu; prefix tiếp theo202612110004; prefix cũ202612100008 chưa dùng được nghỉ, không thêm migration có timestamp trước chuỗi mới đã áp. Những worktree follow-up Wave2 không tự fast-forward khi chưa kiểm trạng thái và nhận phối hợp.
