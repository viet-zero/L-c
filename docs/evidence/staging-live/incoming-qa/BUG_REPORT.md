# BUG_REPORT — Wave 2 QA

Ngày QA: 2026-12-10 (Asia/Shanghai). Commit nền `98cb9445277b277c5990924ef72741ceb9d6d41b`; checkout dirty, các lỗi dưới đây quan sát được trên HEAD cộng working-tree diff. Môi trường kỹ thuật: Windows, Node 24.18.0, npm 11.16.0, Next 16.5.1, Edge 158.0.4370.61.

| ID | Mức | Lỗi / bằng chứng | Môi trường, commit | Điều kiện đóng |
|---|---|---|---|---|
| W2-001 | P1 | Lint fail: `Festival.tsx` unused `updateMusic`, `updateMusicMood`, `updateAudioVolume` (237/249/255) và unused `index` (414). `npm run lint` exit 1. | Windows, working tree + `98cb944…` | `npm run lint` pass trên commit sạch. |
| W2-002 | P1 | Typecheck và build fail: `Festival.tsx:418` state setter type mismatch (`string` so với union); `FortuneActivity.tsx:90,92` tham chiếu `ichingDeck` nhưng import là `iChingDeck`. `npm run typecheck` và `npm run build` exit 1. | Windows, working tree + `98cb944…`; Next compile qua nhưng TS chặn build. | Sửa kiểu/identifier; typecheck và production build pass. |
| W2-003 | P1 | Các luồng online không thể nghiệm thu: không có Supabase URL/anon/service role, OpenAI key/model, hai tài khoản hoặc backend QA. Signup/email verify/recovery, cross-account progress, chuyển Xu Lộc lặp/đồng thời, insufficient balance, unauthorized, block/report, gift/red envelope/shop, admin live và rollback live đều NOT RUN. | Không có backend thật; PGlite chỉ mô phỏng DB. | Chạy integration trên project QA với 2 tài khoản, lưu log/redacted evidence cho từng flow. |
| W2-004 | P1 | Mobile thật chưa nghiệm thu. Không có Android/iPhone vật lý và `adb`; Edge Playwright viewport/touch simulation không thay thế Android Chrome/iOS Safari. | Edge 158 giả lập 390×844; không thiết bị thật. | Bằng chứng Android Chrome và iPhone Safari thật cho danh sách mobile, ghi OS/browser/build. |
| W2-005 | P2 | Tarot UI chỉ rút một lá trên mỗi lượt, không có trải 1/3 lá và nút chia sẻ trong kết quả Tarot dù test logic hỗ trợ draw-without-replacement. | Code review `FortuneActivity.tsx`; E2E không chọn Tarot; working tree + `98cb944…`. | UI trải 1 hoặc 3 lá không trùng, lưu và chia sẻ được; thêm E2E. |
| W2-006 | P2 | Kinh Dịch: kết quả có tên/diễn giải sáng tác, nhưng overline báo “CHƯA CÓ DIỄN GIẢI NGUỒN DUYỆT”, gây nhãn sai/ngược. | Code review Fortune UI; không test E2E Kinh Dịch mới. | Nhãn chính xác trạng thái nguồn và bổ sung UI assertion. |
| W2-007 | P2 | Chưa xác minh migration shared AI budget đã apply và RPC quota/role trên Supabase thật. Unit tests mock REST; DB suite chỉ nạp các migration trước migration mới. Không thể xác nhận atomic quota/authorization production. | PGlite/mocks; không Supabase env. | Apply migration vào project QA, kiểm tra service-role-only và quota song song. |
| W2-008 | P2 | Performance/memory profiling, runtime soak, XSS fuzz và production rate-limit/security integration chưa chạy. Search tĩnh không đủ để kết luận an toàn. | Không có profile/harness production. | Lưu kết quả công cụ đo và test bảo mật có thể tái lập. |
| W2-009 | P3 | Node test runner phát `MODULE_TYPELESS_PACKAGE_JSON` cảnh báo khi import TS ESM. 19 unit test vẫn pass. | Node 24.18.0, `npm test`. | Tùy chọn xử lý module type hoặc loader để giảm cảnh báo. |

Không phát hiện P0 trong phạm vi đã chạy. P1 còn mở nên release gate thất bại.
