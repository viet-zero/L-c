# RELEASE_READINESS — Wave4A, 2026-12-11

**Staging core đã kiểm thử thật; chưa đủ điều kiện production hoặc cập nhật main.**

Bản tích hợp nhận Tab B `948d327/de7c8ab`, C `fadbaba/01632df`, D `b6ce61f/5ffcf18` từ nền a21c206. Source ở codex/wave4a-integration và được fast-forward lên loc/wave2-online; không ghi đè root dirty. Chi tiết và log/ảnh: HANDOFF.md, docs/evidence/wave4a.

Đã đạt:

- Lint/typecheck,42 unit,5 SQL,production build,bundle scan; local Edge E2E14hoạt động,2 map,đổi cảnh/giữ tiến độ/ngày đêm/offline/responsive320–1440. Sau sửa cached artwork đã chạy lại unit/build/E2E với assertion nhãn loading biến mất sau image.decode.
-11 migration đồng bộ,28 LOC tables RLS,39 function,21 policy,6 trigger; postflight không migration/seed chờ, remote SQL lint0 issue.8SQL cũ giữ nguyên nội dung; khác raw checksum006 do original mixed CRLF/LF đã được chứng minh canonical-equivalent.
- Supabase thật: login/logout/refresh/account isolation, ví/transfers/history/daily, import không Xu, shop/quà/inventory/friends, concurrent distinct-key transfer/refund, replay/conflict và public profile consent/private restore.
- Journal2phiên: owner mismatch403 trước ghi, RLS chống cross-account, đồng bộ favorite và unfavorite.6skill activities: server sequence/time,5 Xu/lần, tổng30 Xu QA A, nonce giả/foreign/incomplete bị chặn, action replay/conflict, concurrent claim chỉ1award, collectible quantity1; daily20 chỉ1lần.
- Edge HTTPS UI: A/logout/B,QR/history/shop; B gói bánh nhận5 Xu thật và bộ sưu tập hiển thị tên vật phẩm. Không coi render QR là nghiệm thu camera.
- Native PostgreSQL17.12 isolated restore:67 table fingerprints và catalog/grants/policies/triggers khớp;28 LOC RLS/11 migration. Local admin deny/grant/private draft/publish/revoke/deny/audit PASS; cloud admin vẫn0. Private encrypted archive/DPAPI key/cluster không đưa lên Git.
- Root52file checkpoint vẫn cùng hash,27status entries giữ nguyên. Frontend JS scan không có QA password/OIDC/private keys thực. Vercel bypass tạm thu hồi sau từng lượt; không tắt SSO.

Còn chặn nghiệm thu đầy đủ:

1. User đang cấu hình Brevo. Chưa kiểm SMTP delivery,signup/confirmation/recovery thật; giữ email confirmation và security settings hiện tại.
2. Tài khoản admin được chỉ định chưa tồn tại/confirmed trên Auth. Chưa grant cloud; positive HTTP admin publish/revoke còn chờ user đăng ký và xác nhận. Không operator-confirmed thay user.
3. Android/iPhone thật: camera/motion/audio/PWA/offline/Safari/keyboard/performance/soak chưa kiểm. Edge viewport không phải thiết bị thật.
4. SQL restore cục bộ không thay việc khởi chạy Supabase Auth/Storage từ backup hoặc restore off-site. DPAPI hiện gắn Windows profile; cần key/vault độc lập và diễn tập dịch vụ trên môi trường riêng trước production DR.
5. AI provider/billing cap thật chưa cấu hình/kiểm; static fallback được giữ. Rà soát quyền asset/nội dung và giới hạn plan theo checklist phát hành.

Security Advisor còn1anon SECURITY DEFINER public-profile có consent,31authenticated SECURITY DEFINER RPC có auth/grants/transaction guard,12backing tables RLS không client policy và leaked-password protection disabled trên gói đang dùng. Không thu hồi API hợp lệ hoặc thêm policy rộng để làm sạch cảnh báo; không đổi gói/bảo mật khi chưa được chỉ định. Health Advisor complete0 issue; cửa sổ request-log30phút trên deployment dc7d366 không thấy5xx, không coi đây là đảm bảo uptime dài hạn.

Main vẫn a714f22; chỉ Preview được cập nhật. Latest deployed SHA/canonical alias được đối chiếu qua metadata trong evidence; không coi build thành công là đã nghiệm thu các mục còn chờ.
