# OWNERSHIP — phát triển từ loc/wave1-verified

Mỗi nhiệm vụ dùng worktree riêng từ cùng commit nghiệm thu. Không ghi trực tiếp vào `D:/my_code/app_tet` để tích hợp. Các worktree Wave0 được giữ nguyên. Handoff phải có commit hash, log, ảnh UI, file list và blocker. Các tab không merge lead/main.

| Nhóm/branch chuẩn bị | Chỉ được sửa | Điều kiện tích hợp |
|---|---|---|
| Lead | `src/contracts/**`, `src/festival/{Festival,Activity,LocationScene,AtlasSprite,MotionAction}.tsx`, `src/festival/{content,scenes,progress,environment,world}.ts`, `src/app/{page,layout}.tsx`, `src/app/{spring,living-world}.css`, `public/sw.js`, package/lockfile, docs hợp đồng | Shared registry/shell/CSS chỉ lead tích hợp; tab gửi patch/request nếu cần |
| `loc/next-map-art` | `src/festival/WorldMap.tsx`, `src/festival/MapActors.tsx`, `src/festival/map/**` mới, `public/assets/**`, `docs/MAP-SKINS.md`, `docs/ART_*` | Asset license/manifest; map data trong world.ts gửi patch cho lead; CSS riêng module ở map/ |
| `loc/next-wallet` | `src/lib/supabase.ts`, `src/lib/api-handler.ts`, `src/lib/wallet/**`, `src/app/api/auth/**`, `src/app/auth/**`, `src/app/api/profile/**`, `src/app/api/wallet/**`, `src/festival/account/**` mới, migration `202612090005_*` | UI account riêng module; auth thật + guest balance isolation; secret chỉ server |
| `loc/next-activities` | `src/festival/fortune/**`, `src/festival/fishing/**`, `src/festival/ritual/**`, `src/festival/festival-games/**`, `src/app/api/fortune/**`, `src/app/api/events/**` | Không sửa Activity/Festival/LocationScene/CSS shared; cung cấp exports/props cho lead |
| `loc/next-qa` | `tests/**`, `docs/evidence/**`, `docs/QA_*` | Không sửa production code; báo lỗi kèm bằng chứng |
| Tab7 chờ hợp đồng | `integration/pending/tab7/**` để đề xuất; sau duyệt cấp `src/festival/social/**`, `src/app/api/social/**`, `src/app/api/shop/**`, `src/app/admin/**`, migration `202612090006_*` | Không đưa SQL003 draft vào migrations. Phải dùng schema account003 hoặc adapter được duyệt; không tạo trùng loc_friendships/loc_inventory |

Không trùng ownership giữa các nhóm. Không tự thêm dependency, sửa lockfile, shared types hay migration của nhóm khác. Không sửa/xóa worktree đang có thay đổi của người khác.
