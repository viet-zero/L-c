# OWNERSHIP — Wave 2

Lead Wave2 tích hợp tại worktree `C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave2-online/app_tet`, branch `loc/wave2-online`. Không ghi ngược cả thư mục vào root có thay đổi. Các worktree Wave0/Wave1 được giữ nguyên; phải nhận commit và review trước khi chuyển nền.

| Nhóm | Ownership |
|---|---|
| Lead integration | CONTRACTS/OWNERSHIP/GAP_MATRIX/BASELINE, route shell Festival/Activity/LocationScene, package và lockfile, next.config/vercel/CI, scripts vận hành, migration prefix và release |
| Auth/wallet tiếp theo | src/lib/supabase.ts, runtime-config.ts, api/auth, auth/callback, api/profile/progress/wallet, AccountPanel; thay đổi qua lead trong lượt Wave2 hiện tại |
| Social/admin tiếp theo | app/community, app/home, app/admin, API friends/social/shop/inventory/gifts/admin; dùng schema003/005/006, không tạo bảng tương đương song song |
| Activity/map/art | festival/fortune/fishing/ritual/festival-games, WorldMap/MapActors, assets và module CSS riêng; shared world/content/scenes/CSS gửi patch cho lead |
| QA | tests, docs/evidence; không sửa source production nếu chưa điều phối |

Đã tích hợp commit nội dung/audio `9a35f9d` bằng cherry-pick có giải quyết xung đột; snapshot art/UI/QA từ root ngày2026-12-10 chỉ được nhận sau review. Root và các worktree khác giữ nguyên. Migration AI `202612100001` thuộc gói nội dung và được xét trong chuỗi trước006.

Lead giữ migration tiếp theo `202612100007_*` cho thay đổi sau nghiệm thu006; không tự dùng lại006 hoặc sửa001..005. SMTP/provider secret không nằm trong ownership Git; người quản lý project cấu hình trực tiếp dashboard. Không cấp admin khi chưa xác minh Auth UUID/email.
