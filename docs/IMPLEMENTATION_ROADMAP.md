# Lộ trình theo source bản tích hợp

## Snapshot hiện có

Branch `loc/wave1-verified` là nền guest tích hợp, kiểm thử độc lập với các tab còn chạy ở root. Có hai skin/14 hotspot,14 hoạt động, scene registry, fortune và cấu trúc Kinh Dịch,15 cá/fishing engine,5 nghi thức, Bé Mùi, Thần Tài/cảm biến fallback, config sự kiện qua server,4 atlas và PWA cache. Xem log/ảnh tại `docs/evidence/`.

Auth/profile/wallet API và migrations001..004 có trong source; guest UI chưa gọi chúng để đăng nhập, đồng bộ hay chuyển xu. Source social/shop/admin mới đến giữa lúc tích hợp được giữ nguyên tại `integration/pending/tab7`; schema xung đột nên chưa đưa vào runtime. Không coi các phần này là đã nghiệm thu sản phẩm online.

## Lát tiếp theo, ownership riêng

1. Wallet/account: nối UI account riêng vào shell qua lead; chạy Supabase disposable thật; xác nhận hai tài khoản chuyển100, retry, thiếu tiền, RLS, refresh, hai thiết bị; không import guest coins. Chốt prefix005.
2. Activities/content: hoàn thiện dữ liệu có nguồn cho Kinh Dịch; Tarot tiếp tục draft; thêm test timer/retry, hoàn thiện cảm biến/gesture trên thiết bị thật. Giữ source engine duy nhất trong UI.
3. Map/art: rà nhãn/hotspot theo tranh trên mobile, clearance asset, atlas/art riêng từng cảnh, xử lý reduced motion và BGM có quyền. Sửa shared world/CSS qua lead.
4. Social/shop/admin: hòa giải draft Tab7 với account003, sau đó làm inbox/friend/shop/admin bằng schema thống nhất và transaction server. Prefix006 chỉ sau duyệt; không áp dụng SQL003 draft.
5. QA: Android Chrome và iPhone Safari thật, quyền cảm biến/audio/safe area/PWA, slow network, offline khi chưa mở cảnh, transaction concurrent trên PostgreSQL/Supabase thật.

## Phát hành

Giữ test logs, screenshot, file list, commit và blocker cho mỗi lát. Merge/cherry-pick có review từ worktree riêng, chạy regression theo phần ảnh hưởng. Không deploy công khai khi chưa có hạ tầng/secret/quyền triển khai và asset clearance.
