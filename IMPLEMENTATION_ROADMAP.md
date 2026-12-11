# IMPLEMENTATION_ROADMAP — sau tích hợp Wave4A

1. Đạt: nhận B/C/D có review,giải quyết conflict SQL tests,giữ nguyên root dirty và checkpoint refs/files. Shared ownership ở OWNERSHIP.md.
2. Đạt:11 migration trên staging,28 LOC RLS,39 functions,21policies,6 triggers; lint remote sạch,dry-run không pending. Prefix tiếp theo202612110004.
3. Đạt: real Auth/wallet/social/shop/gifts/inventory,private journal2session,6game có server verifier/idempotency/concurrency và UI thưởng thật. Role admin cloud vẫn chưa grant.
4. Đạt: backup logic được mã hóa và native PostgreSQL17.12 restore vào cluster mới;67 tablehashes và catalog/grants khớp. Full Supabase services/offsite key recovery cần môi trường/operator riêng.
5. Đạt local:42 unit,5 SQL,lint/typecheck/build/bundle,E2E14 hoạt động/2 maps/offline/responsive và cached art loader regression. Source lên Preview,đối chiếu exact SHA/READY/alias và browser thật.
6. Chờ user lưu Brevo SMTP. Sau đó kiểm sender/templates,đăng ký/nhận thư/xác nhận/recovery thật,giữ email confirmation/security settings.
7. Chờ designated admin Auth account confirmed. Xác minh UUID rồi grant có transaction/audit; kiểm positive HTTP draft/publish/revoke cùng session,giữ audit và nội dung.
8. QA tiếp: physical Android/iPhone,camera/motion/audio/PWA/offline/performance/soak; live AI/cost limits nếu bật; asset rights và production DR/release checklist.
9. Main/production chỉ sau RELEASE_READINESS.md và xác nhận phát hành. Không dùng build hoặc SQL restore đơn lẻ thay các mục còn chờ.
