# HANDOFF — Wave 4A, 2026-12-11

Trạng thái: đang tích hợp; chưa đủ điều kiện phát hành production hoặc cập nhật main. Nền nhận bàn giao `loc/wave2-online@a21c206`; lead làm tại `codex/wave4a-integration`, checkout `C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave4a-integration/app_tet`.

## Bảo toàn và tích hợp

Audit refs/worktrees và hash file chưa commit: `docs/evidence/wave4a/git-inventory.json`. Private checkpoint có binary patch, staged patch, bản sao file và Git bundle ở `test-results/wave4a-preservation`; không đưa bundle/dump/env lên Git. Root dirty được giữ nguyên, không đổi branch/reset/clean. So sánh file root với tích hợp: `root-integration-comparison.json`; file khác còn được bảo toàn và phải review, không chép đè bản đã sửa. Một số checkout cũ không còn đăng ký trước lượt này; branch và commit vẫn còn trong bundle.

Tab B dùng branch riêng `codex/wave4b-gameplay-rewards`, migration prefix202612110001, giao reward verifier/UI. Đang chờ commit sau review account-switch async balance guard và full SQL compatibility. Không apply source chưa đóng băng.

Tab C: đã review `fadbaba` và `01632df`, cherry-pick vào lead. Tarot1/3 lá, private journal/API/RLS migration202612110002. Fix ownerId session mismatch trước upsert và server ưu tiên khi merge favorite, giữ guest/account cache riêng. Post-C unit41 PASS. Live multi-session journal test đã chuẩn bị; chưa chạy trước khi migration/deployment có source mới.

Tab D: đã gửi yêu cầu bàn giao; báo cáo Wave2 cũ là evidence lịch sử, không phải nghiệm thu hiện hành. Chờ báo cáo độc lập trên bản tích hợp mới.

## Infra và dữ liệu thật

Supabase staging duy nhất `btglolctzfhcuaaqugfj`: audit trước tích hợp8migration,26bảngRLS,38function,17policy,6trigger. Không có admin membership, bucket hoặc Storage object. Publishable Key mới được giữ; metadata Vercel chỉ ghi tên/scope biến, không giá trị. `APP_ORIGIN` chỉ branch loc/wave2-online; dùng branch này khi cập nhật canonical Preview để giữ CSRF/email callback.

Backup/restore native PostgreSQL17.12 đã thực hiện: pg_dump snapshot read-only chung với fingerprint, AES-256-GCM + Windows DPAPI, private ACL; decrypt và pg_restore vào cluster mới chỉ loopback.65bảng (public/auth/storage/migration history) khớp count/hash,26LOC RLS và wallet grants. Bản sao kiểm deny/grant/private draft/publish/revoke/deny và audit; không cấp QA admin trên staging. Local cluster đã dừng; không xóa/reset database nào. Xem `db-recovery-verification.json` và `docs/WAVE4A_OPERATIONS.md`.

Giới hạn DR: chưa chạy lại dịch vụ Supabase Auth/Storage từ backup, chưa kiểm login sau restore hoặc chuyển sang host khác. Storage bytes không có trong SQL backup; hiện bucket/object count0. Khóa DPAPI gắn Windows profile hiện tại, cần vault/key độc lập để backup off-site có thể khôi phục ở host khác. Không coi SQL restore đơn lẻ là full service DR.

## SMTP/admin còn chờ

User chọn Brevo và đang cấu hình; lead không đổi Auth settings, không tắt email confirmation. Tài khoản admin được chỉ định chưa tồn tại trong Auth. Identity chỉ lưu ở `.env.local` bị bỏ qua; không public email vào repo. Sau SMTP: áp template đúng callback, người dùng đăng ký/xác nhận email/đăng nhập bootstrap profile; lead xác minh UUID rồi grant theo script operator đã có transaction/audit. Positive HTTP admin và email signup/recovery/delivery chưa nghiệm thu. Không mời tài khoản hoặc tự xác nhận email thay user.

## Kiểm thử và staging

Baseline a21c206: lint/typecheck/37unit/4SQL/build/local14activity E2E PASS; ảnh thật có viewport320/390/768/1440, không phải điện thoại vật lý. Sau merge C:41unit PASS. Bằng chứng chi tiết ở `docs/evidence/wave4a`. Phải chạy lại toàn bộ suite sau merge B+C, dry-run migration, apply file mới sau review, kiểm schema/grants, push Preview và đối chiếu exact SHA/READY/canonical alias, rồi chạy real API/browser tests. Mọi bypass tạm phải thu hồi trong finally.

Không cập nhật main khi còn các mục này. Tiếp tục theo OWNERSHIP/CONTRACTS; lead giữ shared shell/lockfile/env/deploy/migration operations, tab không apply cloud riêng.
