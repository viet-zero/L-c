# CONTRACTS — bản tích hợp Wave 1

Nguồn nghiệm thu: branch `loc/wave1-verified`, worktree `C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave1-verified/app_tet`. Các tab đang chạy ở thư mục chính không thuộc snapshot này. Xem `docs/INTEGRATION_HANDOFF.md` và log trong `docs/evidence/`.

## Registry và skin

`src/contracts/loc.ts` giữ 14 ID ổn định: letters, market, lion, lantern, tree, fishing, fortune, luck, incense, bau, lim, choi, pet, treasure. Không đổi/recycle ID đã lưu. `src/festival/content.ts` cung cấp `stops`/`locations`; `src/festival/world.ts` cung cấp `locationRegistry`, hai skin `island|lakeside`, `validateSkins` và `mapSkinManifest`. Mỗi skin có đủ 14 hotspot. Tọa độ nội bộ pin/path là 0..100; hotspot công khai là x/y/w/h 0..1. Manifest và UI dùng cùng hit areas. `src/festival/scenes.ts` là scene registry typed theo `SceneId`; `Activity.tsx` dispatch theo `src/contracts/activities.ts`.

Skin chỉ chứa trình bày. Đổi skin giữ nguyên `Progress`; scene dùng query `?scene=ID`. Vào cảnh từ map thêm một history entry, di chuyển giữa cảnh thay entry, back đóng cảnh và giữ camera. ID sai về map có thông báo. Giữ route shell `src/app/page.tsx`, `layout.tsx`, `Festival.tsx`, `LocationScene.tsx` thuộc lead.

## Trạng thái và hoạt động

Guest storage `loc-progress-v2`; `normalizeProgress` lọc dữ liệu sai kiểu, `readProgress` giữ khóa v1 `loc-coins`/`loc-wishes`. Guest Xu không đi vào ví online. Fish lưu theo tên cũ tại adapter persistence để tương thích save, ID mới lấy từ `fishing/catalog.ts` (15 loài, atlasIndex 0..14). `FishingActivity.tsx` dùng `transitionFishing` và `commitFishCatch`, mỗi lượt giữ/thả một lần; không chạm ví. Timer dọn khi rời cảnh.

`ritual/actions.ts` điều phối hương, hoa, chuông, nến, hoa đăng; mỗi offering duy nhất trong cảnh. `ritual/wishes.ts` tạo điều ước private mặc định, UI hiện chỉ lưu private. `ritual/pet.ts` cung cấp care/restore cho Bé Mùi; không trừng phạt bỏ chăm. `MotionAction.tsx` dùng chung cho fortune và luck, xin quyền sau thao tác, dọn listeners/timer, có fallback chạm.

`fortune/FortuneActivity.tsx` gọi engine 3 xu/6 hào từ dưới lên, quẻ sáng tác và bộ chủ đề. Chỉ số nhị phân 0..63 hiển thị là mã cấu trúc, không giả số thứ tự Văn Vương. Bộ truyền thống/Tarot vẫn draft. `fortune/journal.ts` giữ lịch sử/yêu thích cục bộ. AI `/api/fortune/interpret` trả unavailable + lời tĩnh nếu thiếu cấu hình; chưa nghiệm thu dịch vụ AI thật.

## Môi trường và sự kiện

`environment.ts`: UI phase `dawn|day|sunset|night`, setting phase hoặc auto. `phaseAt` xuất morning/day/sunset/night theo master: 05–10, 10–16, 16–18:30, còn lại đêm. Auto theo giờ thiết bị, cập nhật 30s và resume/focus. Blend liên tục/timezone tùy chỉnh chưa triển khai. Reduced motion/save power thuộc Festival/WorldMap/CSS.

`festival-games/config.ts` là cấu hình sự kiện công khai; `GET /api/events` cung cấp config/serverNow/status, no-store. `EventBanner` gọi `festivalEligibility` bằng giờ server, refresh/resume và báo offline rõ. Cấu hình chỉ trình bày; không phát thưởng.

## Asset

`AtlasSprite.tsx` cắt atlas bằng CSS: fish 5x3, NPC 4x2, props 4x4, items 6x5. UI câu cá/sổ cá, NPC/Bé Mùi, nghi thức/Thần Tài, map và bảo vật dùng atlas. Hồ câu ban đêm dùng `scene-pond-night.webp`. Manifest nguồn/quyền ở `public/assets/asset-manifest.json`; chưa phải mọi asset đã được clearance phát hành.

## Auth, API và ví

`src/lib/supabase.ts` xác minh user với provider và cookie HttpOnly; cần `SUPABASE_URL`/`SUPABASE_ANON_KEY`. Không có service key trong client. API hiện có auth signup/login/logout/recovery/password/session, callback, profile, wallet/balance/history/transfer/daily, events và fortune interpret. Error Auth/wallet: `{error:{code,message,requestId}}`, no-store/private. Transfer nhận `{receiverId: mã công khai 8 số, amount: integer 1..2000, idempotencyKey: UUID, message?: <=140}`. History cursor là ledger id thập phân, thứ tự giảm dần, tối đa 50 entries.

Các route tài khoản/ví đã nằm trong build; UI snapshot vẫn là khách và chưa gọi chúng để đồng bộ hoặc chuyển xu. Không tuyên bố đã nghiệm thu online. Shared typed `WalletClient`/`unavailableWallet` trong `src/contracts/loc.ts` không tạo biên nhận thành công giả.

Migration chạy theo thứ tự:
1. `202612090001_loc_foundation.sql`: ví welcome120, daily20 theo ngày VN, chuyển1..2000, cap5000/ngày, RLS/ledger.
2. `202612090002_wallet_auth_rewards.sql`: Auth trigger, nonce, rate caps, blocks, audit/outbox.
3. `202612090003_account_progress_inventory.sql`: public ID8 số, private progress/import không nhận coins, friend/item RPC nền.
4. `202612090004_guard_activity_reward_authority.sql`: chỉ server role gọi claim activity reward; nonce không phải bằng chứng hoàn thành.

Không sửa các migration đã phát hành. Prefix005 dành Tab2; prefix006 dành Tab7 sau khi hợp đồng schema được lead duyệt. Bản social/shop/admin xung đột schema được bảo toàn tại `integration/pending/tab7/`, không nằm trong runtime/migration chain.

## Event names đích

`activity.completed`, `wallet.updated`, `inventory.updated`, `scene.changed` là shared types. Chưa có event bus dùng xuyên app; event client không cấp thưởng server.
