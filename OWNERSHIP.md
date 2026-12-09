# Quyền sở hữu file LỘC V3

Mỗi chat dùng worktree riêng. Giữ branch tích hợp tại Tab 0, không chạy `reset` hay `clean` trên worktree có thay đổi. Giữ các thay đổi đang làm ở thư mục chính tới khi từng chat gửi commit hoặc danh sách file và handoff. Tab 0 chỉ hợp nhất sau khi đọc diff.

| Tab | Đường dẫn được giao | Branch |
|---|---|---|
| 0 Điều phối | `src/contracts/**`, shell `src/app/{layout,page}.tsx`, `src/festival/{Festival,Activity,LocationScene,content,scenes,progress}.*`, `00_MASTER.md`, `CONTRACTS.md`, `OWNERSHIP.md`, `GAP_MATRIX.md`, `BASELINE.md`, `HANDOFF.md`, package và lockfile, đăng ký migration | `loc/tab-0-foundation` |
| 1 Map | `src/festival/{world,WorldMap,MapActors,environment}.*`, `src/app/living-world.css` | `loc/tab-1-map` |
| 2 Auth và ví | `src/lib/{auth,wallet}/**`, `src/app/api/{auth,wallet}/**`, `supabase/migrations/202612090002_*.sql` | `loc/tab-2-wallet` |
| 3 Quẻ | `src/festival/fortune/**` | `loc/tab-3-fortune` |
| 4 Hồ và nghi thức | `src/festival/{fishing,ritual}/**` | `loc/tab-4-fishing` |
| 5 Hội xuân | `src/festival/festival-games/**` | `loc/tab-5-festival` |
| 6 Mỹ thuật | `public/assets/**`, `docs/{ART_DIRECTION,IMAGE_PROMPTS}.md`, `src/festival/audio.ts`, CSS riêng dùng đường dẫn do Tab 0 đăng ký | `loc/tab-6-art` |
| 7 Xã hội, cửa hàng, quản trị | `src/lib/{social,shop}/**`, `src/app/api/{social,shop}/**`, `src/app/admin/**`; đề xuất migration bắt đầu ở `202612090003` | `loc/tab-7-social` |
| 8 QA | `tests/**`, `docs/TEST_PLAN.md`, ảnh và log kiểm thử. Tab 0 tạo harness ban đầu. | `loc/tab-8-qa` |

Đề xuất đổi cảnh hoặc thêm điểm dừng qua Tab 0 để nối registry. Tab 2 cấp hợp đồng Auth và ví trước khi Tab 7 dùng. Tab 7 và Tab 8 lấy phiên bản tích hợp theo từng mốc. Base của Wave 1 là commit Wave 0 đã nghiệm thu. Giữ nguyên migration `202612090001` đã tồn tại; mỗi migration kế tiếp được cấp số duy nhất sau khi đối chiếu lịch sử DB thực.

## Worktree Wave 1

- `loc/tab-1-map`: `C:/Users/MyLaptop/.codex/worktrees/loc-v3-map/app_tet`
- `loc/tab-2-wallet`: `C:/Users/MyLaptop/.codex/worktrees/loc-v3-wallet/app_tet`
- `loc/tab-3-fortune`: `C:/Users/MyLaptop/.codex/worktrees/loc-v3-fortune/app_tet`
- `loc/tab-4-fishing`: `C:/Users/MyLaptop/.codex/worktrees/loc-v3-fishing/app_tet`
- `loc/tab-5-festival`: `C:/Users/MyLaptop/.codex/worktrees/loc-v3-festival/app_tet`
- `loc/tab-6-art`: `C:/Users/MyLaptop/.codex/worktrees/loc-v3-art/app_tet`
