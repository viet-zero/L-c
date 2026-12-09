# Integration handoff — Wave1 snapshot

Bản kiểm tra nằm tại `C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave1-verified/app_tet`, branch `loc/wave1-verified`. Thư mục chính `D:/my_code/app_tet` vẫn có các tab đang phát triển theo lựa chọn của user; không dùng root làm bằng chứng cho snapshot này.

## Bảo toàn và nguồn thay đổi

Audit đầu lượt thấy root tại fdf3ebe với thay đổi chưa commit;7worktree Wave0 sạch cùng commit a714f22. Không merge các branch chỉ vì tên; so sánh source trước, chụp root thành5commit chức năng:

| Commit | Nhóm bảo toàn | Tab theo ownership/handoff |
|---|---|---|
|6183b29|shared contracts/tooling/docs|Lead|
|e6f56d3|map registry,14hotspot,scene navigation/environment|Map + shared lead integration|
|6236e37|fortune/fishing/ritual/festival modules và Activity consumer ban đầu|Tabs3/4/5 + lead|
|f060985|wallet migration002 + TAB2_HANDOFF|Tab2|
|fafa3f2|atlases/manifest/night art + TAB6_ASSET_HANDOFF|Tab6|

Các attribution này theo ownership và handoff có sẵn. Vì nhiều thay đổi nằm chung trong root chưa commit, Git không chứng minh chính xác người/tab đã viết từng dòng. Không bịa author. `8e4ba6f` chụp source tích hợp và các bản nháp mới xuất hiện khi tab vẫn đang chạy; bản gốc ở root được giữ nguyên. Xem `docs/evidence/worktree-audit.json`.

## Kết nối runtime

- Festival -> WorldMap -> locationRegistry/hotspots/scene registry -> Activity typed dispatch.
- FishingActivity -> transitionFishing -> fishCatalog -> commitFishCatch -> guest progress; retry/miss/release/keep có luồng thực.
- Activity rituals -> transitionRitual/createWish; Pet -> updatePet; luck/fortune -> MotionAction.
- AtlasSprite hiện dùng trong map/scene NPC/Bé Mùi/fish collection/props/items; hồ đêm đổi art theo phase; SW precache cả art mới.
- EventBanner -> GET/api/events -> festivalEligibility với server clock và no-store.
- Auth/wallet routes và migrations có mặt; guest UI chưa kết nối account. Không mock online success.

## Cách chạy

Node24 để chạy test native TypeScript/registerHooks; runtime Next cần Node theo package hỗ trợ. Chạy `npm ci`, `npm run build`, `npm start -- --port 3100`, mở http://localhost:3100. Sau npm ci có thể chạy `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:db`, `npm run test:e2e`. E2E cần Edge được cài trên Windows. E2E tự mở port trống và tự dừng server sau khi chạy.

Log cuối: `docs/evidence/{typecheck,lint,unit,database,build,e2e}.log`. Ảnh thật: `docs/evidence/screenshots/`. Viewport mobile là mô phỏng390x844, desktop1440x1000; không thay thế kiểm tra thiết bị thật.

## Chưa nghiệm thu

Supabase online,hai tài khoản thật,chuyển100xu qua UI/concurrency,thiết bị iPhone/Android thật,nguồn/quyền asset cũ,AI thật,hosting/HTTPS. Blend thời gian liên tục/timezone tùy chọn chưa có. Các bộ nội dung cổ/Tarot đang draft.

Social/shop/admin draft xung đột account schema003 được bảo toàn tại `integration/pending/tab7`. Cần lead hòa giải schema và prefix006 trước khi đưa vào runtime. Không apply SQL pending. Các thay đổi root đến sau snapshot cần handoff commit và review lại.

## Hướng tích hợp

Dùng `loc/wave1-verified` làm điểm xuất phát các worktree tiếp theo trong OWNERSHIP.md. Không chép ngược nguyên thư mục vào root đang bận. Khi các tab dừng ghi và giao commit, lead so diff từng lát từ snapshot, tích hợp theo dependency, chạy regression liên quan. Push branch riêng lên GitHub để review; không ép ghi đè branch đang dùng.
