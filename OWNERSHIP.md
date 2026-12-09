# OWNERSHIP — Phân chia file

Quy tắc: không sửa ngoài danh sách nếu chưa được Tab 0 cập nhật hợp đồng. Không có branch/worktree riêng hiện tại vì checkout này không có `.git`.

| Tab | Ownership dự kiến |
|---|---|
| Tab 0 | `00_MASTER.md`, `CONTRACTS.md`, `OWNERSHIP.md`, `GAP_MATRIX.md`, `BASELINE.md`, `docs/ARCHITECTURE.md`, `package.json`, `package-lock.json`, mọi `supabase/migrations/*` và route/API shared, tích hợp |
| Tab 1 Map | `src/festival/WorldMap.tsx`, `src/festival/world.ts`, `src/festival/MapActors.tsx`, map CSS (phối hợp Tab 6 trước khi cùng sửa CSS) |
| Tab 2 Auth/economy | `src/lib/auth/**`, `src/lib/wallet/**`, `src/app/api/wallet/**`, migration chỉ khi Tab 0 cấp prefix; không sửa shared types/lockfile |
| Tab 3 Fortune | `src/festival/fortune/**` (tạo mới), nội dung quẻ riêng; không sửa `content.ts` nếu chưa điều phối |
| Tab 4 Fishing/ritual | `src/festival/fishing/**`, `src/festival/ritual/**` (tạo mới) |
| Tab 5 Festival | `src/festival/festival-games/**` (tạo mới) |
| Tab 6 Art | `public/assets/**`, manifest nguồn/quyền asset mới; CSS phối hợp Tab 1 |
| Tab 7 Social/shop/admin | `src/lib/social/**`, `src/lib/shop/**`, `src/app/api/social/**`, `src/app/api/shop/**`, `src/app/admin/**` (sau khi Tab 2 contract sẵn sàng) |
| Tab 8 QA | Chỉ kiểm tra và ghi báo cáo; không sửa code ngoài khi được giao cụ thể |

Shared types, registry, route shell, migrations và lockfile luôn thuộc Tab 0. Không dùng chung working directory để làm song song; cần Git worktree riêng sau khi khôi phục Git metadata.
