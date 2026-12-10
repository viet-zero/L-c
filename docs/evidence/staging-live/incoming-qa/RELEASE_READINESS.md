# RELEASE_READINESS — Wave 2

**Kết luận: NOT READY — không phát hành.** Có lỗi P1 ở cổng build (lint, TypeScript, production build). Các luồng online thật và thiết bị thật chưa được cung cấp để nghiệm thu.

## Phạm vi và dấu vết

- Thời điểm: 2026-12-10 (Asia/Shanghai).
- Môi trường: Windows, Node v24.18.0, npm 11.16.0, Next.js 16.5.1, Microsoft Edge 158.0.4370.61.
- Commit nền: `98cb9445277b277c5990924ef72741ceb9d6d41b` (`loc/wave1-integration`). Checkout có nhiều thay đổi chưa commit; các kết quả phản ánh **HEAD cộng working tree tại thời điểm kiểm tra**, không phải commit sạch. Branch có một commit ahead of origin.
- Không có Android/iPhone vật lý (adb không khả dụng), Supabase credentials/project hoặc OpenAI key/model. Chỉ `.env.example` hiện diện. Không đánh đồng giả lập Edge với điện thoại thật.
- E2E evidence: `docs/evidence/wave2-activities/` (map, map desktop, fishing, fortune, pet, pond night); thêm screenshots trong `docs/evidence/screenshots/`. Các viewport ảnh là bằng chứng trình duyệt giả lập.

## Kết quả kiểm tra

| Nhóm | Kết quả | Bằng chứng/môi trường |
|---|---|---|
| 14 hoạt động, 2 skin, chuyển cảnh, progress qua skin/reload/offline, hồ cá, mini-games | PASS theo Edge E2E; test chạy qua toàn bộ 14 hoạt động guest | `npm run test:e2e`, Edge 158, viewport 390×844, Playwright `isMobile`/touch emulation; 1/1 pass. Không chứng minh mobile vật lý hay online sync. |
| Fortune algorithm/deck | PASS test: 64 line vectors, 3-card draw không trùng, completeness test cho deck, journal/favorite và AI fallback/injection checks | `npm run test:module -- tests/fortune.test.mjs tests/social-admin.test.mjs`; 8/8 pass. |
| Fortune UI tích hợp | PARTIAL/FAIL | Tarot chỉ rút một lá/lượt UI, chưa thấy share action; không nghiệm thu 1/3 spread. Kinh Dịch UI còn nhãn “CHƯA CÓ DIỄN GIẢI NGUỒN DUYỆT” trong khi hiển thị diễn giải biên soạn. Chưa thấy UI E2E chọn Tarot. |
| Unit | PASS | `npm test`, 19/19. Có cảnh báo Node MODULE_TYPELESS_PACKAGE_JSON. |
| Database | PARTIAL PASS | `npm run test:db`, 2/2 PGlite. Không phải test Supabase thật; migration mới `202612100001_shared_ai_limits.sql` chưa được chứng minh đã deploy. |
| Browser E2E | PASS giới hạn | 1/1 Edge giả lập; không chạy Android Chrome thật/iPhone Safari thật, PWA install, sensor permission, pinch zoom hay app background trên thiết bị. |
| Lint | FAIL | `npm run lint`: 4 lỗi unused trong `src/festival/Festival.tsx` (237, 249, 255, 414). |
| TypeScript | FAIL | `npm run typecheck`: `Festival.tsx:418` state setter nhận string không tương thích union; `FortuneActivity.tsx:90,92` dùng `ichingDeck` chưa khai báo (import là `iChingDeck`). |
| Production build | FAIL | `npm run build`: compile qua, dừng ở cùng 3 lỗi TypeScript. |
| XSS/static security | PARTIAL | Search tĩnh trong `src` không thấy `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `Function(`. Không thay thế fuzz/integration review. AI test kiểm tra reviewed IDs, injection field, unsafe output fallback và rate-limit process-local. |
| RLS/API authorization/social/admin | PARTIAL | PGlite kiểm tra đăng ký logic xã hội, quà/shop/admin, draft/publish/rollback và chặn user thường. Không test RLS/API trên Supabase thật, hai tài khoản thật, email verification/recovery, transfer concurrency thật, rate limit production. |
| AI | NOT AVAILABLE | Không có API key/model; UI fallback tĩnh là đúng hành vi. Shared budget cần migration + Supabase service role/HMAC key, chưa triển khai/xác minh online. |
| Performance, bộ nhớ, runtime soak | NOT RUN | Chưa có profile đo lường hoặc soak evidence. |
| Điện thoại thật | NOT RUN | Không có Android Chrome/iPhone Safari vật lý; chưa nghiệm thu PWA, safe area, motion permission/denial, audio, network loss, resume/lifecycle. |

## Release gate

Không đề xuất phát hành cho đến khi P1 trong `BUG_REPORT.md` được sửa và lint/typecheck/build pass; các luồng online bắt buộc được chạy trên backend cấu hình với hai tài khoản độc lập; và Android Chrome/iPhone Safari vật lý được nghiệm thu. Các kiểm tra đó cần gắn với một commit sạch mới.
