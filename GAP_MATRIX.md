# GAP_MATRIX — Audit 2026-12-09

| Yêu cầu | File/vị trí | Trạng thái thực | Bằng chứng | Thiếu | Owner |
|---|---|---|---|---|---|
| 14 hoạt động ổn định | `src/festival/content.ts` | Có 14 IDs | `stops` khai báo 14 entries | Chưa có test kiểm tra registry-map-scene khớp | Tab 0 + Tab 8 |
| Scene registry | `src/festival/scenes.ts` | Có 14 entry | `scenes` typed bằng `Record` | `sceneFor` có thể trả undefined cho ID sai; chưa validate cấu hình | Tab 0 |
| Hai map skin cùng ID | `src/festival/world.ts` | Có `island`, `lakeside`; cùng 10 locations | `places` khai báo 10 IDs mỗi skin | Đây không phải 14 stops; master nói 14 điểm dừng, cần phân biệt activities và locations | Tab 0 + Tab 1 |
| Environment | `src/festival/environment.ts` | Auto/manual cơ bản | `Phase`, `TimeSetting`, `useSky` | Không blend, timezone config, reduced motion/audio contract; dawn naming khác master | Tab 0 |
| Guest progress | `src/festival/progress.ts` | Có localStorage v2 và migration keys | `Progress`, `readProgress`, `writeProgress` | Không đồng bộ online; dữ liệu JSON chưa được runtime-validated | Tab 0 |
| Supabase wallet | `supabase/migrations/202612090001_loc_foundation.sql` | SQL migration hiện diện | RPC/RLS/schema trong SQL | Không xác nhận đã apply lên project thật; không có auth/API routes | Tab 2 |
| API route shell | `src/app` | Chỉ UI route | `npm run build` liệt kê `/`, `/_not-found`; không có `src/app/api` | Mọi endpoint trong `API_SPECIFICATION.md` là roadmap, chưa implement | Tab 0 + Tab 2 |
| Reward policy | Economy doc + migration | Guest 120; SQL welcome 120, daily 20; transfer limits | `docs/ECONOMY_DESIGN.md`, migration | Không có server activity reward API; không nghiệm thu online | Tab 2 |
| Art assets | `public/assets` | Có bản đồ, scene art, NPC | file tree | Chưa thấy manifest nguồn/giấy phép | Tab 6 |
| Test automation | `package.json` | Có build/typecheck | scripts | Không có lint/unit/integration/E2E script | Tab 8 |
| Git ownership/commit | checkout root | Không có `.git` | `git status` trả fatal “not a git repository”; `.git` path vắng mặt | Không xác định status/branch, không thể commit hoặc tạo worktree an toàn | Người quản lý checkout / Tab 0 |
