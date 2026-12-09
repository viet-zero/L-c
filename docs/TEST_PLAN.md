# Kiểm tra bản tích hợp

Các bài kiểm tra và bằng chứng hiện hành ở `tests/` và `docs/evidence/` của branch `loc/wave1-verified`.

| Lệnh | Phạm vi |
|---|---|
|npm run typecheck|TypeScript strict cả source/route|
|npm run lint|ESLint JS/TypeScript rules cho src/tests/SW|
|npm test|17test contract/engine,14ID,2skin,64tổ hợp hào,15cá,retry,idempotent inventory,privacy/pet/ritual,boundary sự kiện,save legacy và corrupt save|
|npm run test:db|PGlite áp migrations001..004 + seed;Auth stub,user bootstrap,RLS,100xu,retry/conflict/insufficient/negative/self,blocks,nonce authority/replay,audit/outbox|
|npm run build|Production build Next.js thực|
|npm run test:e2e|Edge,14hoạt động quaUI,miss/catch/keep/release,6hào,chỉđỏ,5ritual,pet,sensor denied,two skins,progress deep equality,reload/night art/offline,browser back/invalid scene,API401/403/no-store,mobile vàdesktop screenshot|

Test browser dùng viewport390x844 có touch và1440x1000;không phải iPhone/Android thật. SQL chạy in-memory,không chứng minh transaction concurrent trên Supabase thật. AI/Auth/online transfer không được báo nghiệm thu khi chưa có cấu hình.

Các tuyên bố kiểm tra từ docs phiên bản cũ chỉ là lịch sử;tham chiếu log hiện tại để biết lệnh thực tế đã chạy. Mỗi lần đổi source phải chạy lại kiểm tra liên quan và chụp UI khi thay đổi hình ảnh.
