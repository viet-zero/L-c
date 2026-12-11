# Live staging — Wave4A hiện hành, 2026-12-11

Supabase `btglolctzfhcuaaqugfj` có11 migration,28 LOC tables bậtRLS,39 functions,21policies,6 triggers. Source B/C/D đã tích hợp vào loc/wave2-online. Canonical Preview: https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app (có Vercel Authentication).

Real API/browser đã kiểm: Auth/session/refresh/logout,account isolation,wallet/transfers/daily/history/QR render,shop/gifts/inventory/friends,distinct-key concurrent overdraft/refund,public-profile consent/privacy,private journal2session và6skill rewards. Server cấp5 Xu/game,once/game/ngày; replay/concurrent không nhân tiền hoặc vật phẩm. UI B gói bánh nhận5 Xu thật và xem tên collectible trong bộ sưu tập. Cached scene loading-state fix được kiểm local E2E và kiểm lại browser trên Preview.

NativePG17.12 isolated SQL restore khớp67 tablehashes/catalog/grants,28 LOC RLS/11 migration,local admin grant/publish/revoke/audit. Không khởi chạy Supabase services hoặc nghiệm thu offsiteDR. Không grant QA admin trên cloud.

User đang cấu hình Brevo; designated admin account chưa tồn tại/confirmed. Email delivery/signup/confirmation/recovery và positive HTTP admin còn chờ. Confirmation/security settings giữ nguyên. Thiết bị thật/AI provider/production DR chưa đủ nghiệm thu. Main vẫn a714f22,không promote production.

Nguồn sự thật: [HANDOFF](../HANDOFF.md),[RELEASE_READINESS](../RELEASE_READINESS.md),[operations](WAVE4A_OPERATIONS.md),[evidence](evidence/wave4a/). Evidence Wave2 và report D snapshot7096784 là lịch sử theo scope riêng; không đánh đồng với deployment mới. Latest exact SHA/READY/canonical alias được ghi trong deployment metadata khi chốt; runtime API source đã kiểm tại dc7d366.
