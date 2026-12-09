# CONTRACTS — Tab 0 baseline

Trạng thái: hợp đồng ánh xạ từ code hiện có ngày 2026-12-09. Đây là giao diện để phát triển tiếp, không khẳng định backend/API đã tồn tại.

## Stable IDs và registry hiện có
Location/activity IDs lấy từ `src/festival/content.ts` và `src/festival/scenes.ts`: `letters`, `market`, `lion`, `lantern`, `tree`, `fishing`, `fortune`, `luck`, `incense`, `bau`, `lim`, `choi`, `pet`, `treasure` (14). Cùng danh sách hiện được dùng cho điểm dừng và cảnh. Không đổi ID; additions cần cập nhật content, map skin, scene registry và kiểm tra tiến độ cùng lúc.

Scene registry hiện là `scenes` trong `src/festival/scenes.ts`; mỗi entry có art, theme, layout, nearby tùy chọn, sound. Hai skin `island`, `lakeside` trong `src/festival/world.ts`; tọa độ hiện là phần trăm (0..100), paths/links/actors/lanterns/water/occlusion là dữ liệu trình bày. Khi thêm API normalized 0..1 phải có adapter hoặc versioning, không âm thầm diễn giải lại dữ liệu cũ.

## Progress và môi trường
`Progress` guest ở `src/festival/progress.ts`: coins, giftDate, visited, letters, fortunes, fish, treasures, wishes, earlierWishes, petName, petCare, fishBlessing; storage key `loc-progress-v2`, có nâng cấp từ `loc-coins` và `loc-wishes`. Đây là local guest state, không phải nguồn số dư online.

`src/festival/environment.ts` định nghĩa phase `dawn|day|sunset|night` và setting `auto` hoặc phase. Hiện auto dùng đồng hồ thiết bị, cập nhật 30 giây; chưa có blend/timezone/reducedMotion/audio trong type này. Hợp đồng mở rộng theo master: `Environment {mode: auto|manual, timezone: IANA string, phase: morning|day|sunset|night, blend: 0..1, reducedMotion: boolean, audioEnabled: boolean}`; adapter map `dawn` cũ thành `morning`.

## Wallet, auth và reward
Migration hiện tại: `supabase/migrations/202612090001_loc_foundation.sql`; bảng `loc_profiles`, `loc_wallets`, `loc_transfers`, `loc_daily_envelopes`, `loc_ledger`, `loc_fortunes`; RPC `loc_open_wallet()`, `loc_claim_envelope()`, `loc_send_gift(target, coins, idempotency_key, note)`. SQL có welcome 120, daily envelope 20, transfer 1..2000 và giới hạn gửi 5000/ngày. Đây là Supabase SQL contract; app chưa có API route/Auth adapter theo file tree.

Online wallet request contract (chưa implement): `transfer(receiverId: string, amount: integer, idempotencyKey: UUID, message?: string)`. Balance/history lấy từ server session đã xác thực. Client không gửi balance/reward. Gift/shop cần transaction nguyên tử. Guest balance không được import vào online wallet.

Chuẩn lỗi cho API mới: `{error:{code:string,message:string,requestId:string}}`; code ổn định dạng `AUTH_REQUIRED`, `INVALID_ARGUMENT`, `INSUFFICIENT_BALANCE`, `DAILY_LIMIT`, `IDEMPOTENCY_CONFLICT`, `NOT_FOUND`, `RATE_LIMITED`, `INTERNAL`. Không đổi lỗi RPC hiện hữu nếu chưa có adapter mapping.

Auth states: `guest|authenticated|loading`. Email và dữ liệu riêng tư không public. RLS deny-by-default; service key server-only. Hiện chưa thấy Supabase client/server auth integration hoặc `src/app/api` routes.

## Route shell và UI adapter
Route shell hiện có `src/app/page.tsx` và `src/app/layout.tsx`; build sinh `/` và `/_not-found`. Không có route handler API hiện tại. Adapter backend cần trả typed result và explicit unavailable/error state; mock chỉ trong test/dev. Không được trả fake success khi production service chưa cấu hình.

## Event names
`activity.completed`, `wallet.updated`, `inventory.updated`, `scene.changed`. Event client chỉ cập nhật UI; reward online chỉ do server xác nhận.

## Migration allocation
Prefix đã dùng: `202612090001`. Tab 0 giữ prefix tiếp theo `202612090002` để dành cho migration nền tiếp theo. Chỉ cấp thêm sau khi xác minh lịch sử migration và môi trường đích; không sửa migration đã áp dụng.
