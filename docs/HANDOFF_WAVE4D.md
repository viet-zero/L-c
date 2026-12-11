# HANDOFF_WAVE4D — QA độc lập và diễn tập recovery

**Trạng thái:** bàn giao kết quả review read-only; **chưa Release Ready**. Đây không phải xác nhận toàn bộ Wave 4D. Full browser/build/E2E đang chờ Tab B chốt, theo chỉ thị Wave4A.

## Nguồn và dấu vết

- Ngày: 2026-12-11 (Asia/Shanghai).
- Baseline Lead: worktree `C:\Users\MyLaptop\.codex\worktrees\loc-v3-wave4a-integration\app_tet`, branch `codex/wave4a-integration`, HEAD `70967842abc2e784a6db31bf54a7cda421601b3a`.
- Worktree Lead hiện **không sạch**. Có `M GAP_MATRIX.md`, `M RELEASE_READINESS.md`, `M scripts/db-recovery-rehearsal.mjs`, `?? HANDOFF.md`, `?? docs/evidence/wave4a/post-c-unit.log`, `?? docs/evidence/wave4a/root-integration-comparison.json`; recovery JSON cũng đã thay đổi so với HEAD.
- Wave4D handoff riêng: branch `codex/wave4d-qa`, worktree `C:\Users\MyLaptop\.codex\worktrees\wave4d-qa\app_tet`, tạo từ baseline trên. Commit của handoff được ghi sau khi commit tài liệu này; không thay đổi root hoặc worktree Lead.
- Staging URL theo `docs/LIVE_STAGING.md`: `https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app`. URL đang yêu cầu Vercel Authentication. Lượt kiểm tra này dừng ở trang sign-in trong tab browser tách biệt; chưa xác minh deployment đang phục vụ SHA 7096784. Kết quả Wave2 ngày 10/12 chỉ là historical evidence, không được tính là Wave4D pass.

## Phạm vi review recovery/admin

Đã đọc `scripts/db-recovery-rehearsal.mjs`, `supabase/operations/admin.sql`, `docs/evidence/wave4a/db-recovery-verification.json` và log unit sau tích hợp. **Không chạy lại script** và không ghi lên Supabase, Vercel, admin membership, SMTP hay DB nguồn.

### Recovery evidence — PASS có giới hạn

JSON hiện tại ghi thời điểm `2026-12-11T06:09:38.153Z`, `sourceRef=btglolctzfhcuaaqugfj`, trạng thái PASS:

- 65 bảng nguồn trong phạm vi schema `public`, `auth`, `storage`, `supabase_migrations`; fingerprint hàng nguồn và bản restore khớp.
- 26 bảng ứng dụng LỘC, 8 migration; tất cả bảng LOC bật RLS.
- So sánh snapshot và bản restore cho tables/functions/policies/triggers: đều `true`.
- Restore vào PostgreSQL native 17.12 mới trên `127.0.0.1`; local cluster đã dừng.
- QA admin negative-before-grant, draft private, publish visible, revoke immediate, audit preserved và repeated grant/revoke no-op đều `true`; `cloudAdminGranted=false`.
- `applicationRowsWrittenOnSource=false`.

Script có guard Windows + `LOC_APPROVE_RESTORE_SOURCE` khớp staging ref; giới hạn output trong `test-results/db-recovery`, đặt ACL riêng, tạo cluster loopback, dump snapshot repeatable-read/read-only, mã hóa AES-256-GCM và bảo vệ khóa bằng Windows DPAPI. Dữ liệu kiểm tra grant/admin được chạy trên bản restore cục bộ.

**Tính toàn vẹn commit:** evidence JSON trong worktree Lead khác file tại HEAD 7096784 (HEAD timestamp `06:03:04.005Z`, working-tree timestamp `06:09:38.153Z`). Script cũng có diff chưa commit bổ sung snapshot role/catalog comparison. Vì vậy các kiểm tra bổ sung trong JSON hiện hành chưa được gắn với commit 7096784; yêu cầu Lead commit/review code + evidence cùng nhau trước khi dùng làm artifact release.

### Giới hạn recovery — chưa nghiệm thu Full Supabase DR

Evidence tự ghi `storageObjectsBackedUp=false`, `supabaseServicesRestored=false`; `storage.objects` hiện có 0 dòng. Bài diễn tập xác minh khôi phục SQL native, không khôi phục Auth/Storage/Supabase services được quản lý, object storage, cấu hình SMTP, secrets, edge functions, PITR hoặc một project Supabase mới. Không gọi đây là full service disaster recovery hay backup/restore của toàn bộ sản phẩm.

`supabase/operations/admin.sql` yêu cầu UUID + email trùng người dùng đã xác nhận email + profile tồn tại; thao tác grant/revoke trong transaction, có audit và idempotent. Review chỉ xác minh code và bài diễn tập cục bộ. Chưa nghiệm thu người admin được chỉ định, positive admin trên staging, publish/rollback live hay thu hồi quyền live.

## Kết quả kiểm tra đã có

- `docs/evidence/wave4a/post-c-unit.log`: 41 unit test pass trên worktree Lead; log phát cảnh báo `MODULE_TYPELESS_PACKAGE_JSON`. Đây không phải full suite, build hoặc browser E2E.
- Full lint/typecheck/build/E2E chưa chạy theo yêu cầu chờ Tab B.
- Browser staging: chưa chạy flow ứng dụng do Vercel Authentication; không dùng phiên trình duyệt cá nhân. Tab thử nghiệm được tạo riêng. Cần người dùng hoàn tất đăng nhập Vercel trong tab đã chuyển quyền điều khiển rồi trả lại để tiếp tục.
- Không có kiểm tra thiết bị vật lý trong lần này.

## Wave4D acceptance matrix

| Hạng mục | Trạng thái 11/12 | Ghi chú |
|---|---|---|
| 14 hoạt động, 2 map, scene, ảnh lỗi, mạng chậm/offline | NOT RUN Wave4D | Chờ staging auth và Tab B chốt; Wave2 E2E cũ không chứng minh staging hiện tại. |
| Email signup/verify/recovery | BLOCKED | SMTP Brevo do người dùng cấu hình; không có bằng chứng email delivery. |
| Hai tài khoản, Xu, lì xì, bạn bè, shop, quà, gameplay reward | NOT RUN Wave4D | Historical Wave2 online checks không tính là pass cho deployment mới; reward claim trước đó fail-closed 503 do thiếu verifier. |
| Chống lặp/đồng thời, RLS, unauthorized | NOT RUN Wave4D | Có historical staging evidence trong Wave2; phải rerun trên deployment SHA đã xác nhận. |
| Admin | PARTIAL | Code + local restore simulation reviewed; chưa positive test admin trên staging. |
| AI thật/quota/fallback | NOT RUN live | Chưa có evidence Wave4D về provider/key/quota trên staging; fallback test cũ là unit/mock. |
| PWA/cache/private data, QR camera, sensor, audio | NOT RUN physical/live | Service-worker code/unit không thay việc chạy trên staging/thiết bị. |
| Responsive 320 px–desktop | NOT RUN current staging | Chưa đo đủ kích thước trên deployment mới. |
| Hiệu năng/RAM/FPS/leak | NOT RUN | Chưa có profiler/soak artifacts. |
| Backup/restore/rollback | PARTIAL | SQL snapshot restore local PASS; Supabase services/Storage objects/PITR/full DR chưa thử. |

## Blockers và mức độ

- **P1 — staging chưa truy cập được:** Vercel sign-in đang chặn browser; chưa xác nhận SHA thực tế đang chạy. Cần người dùng đăng nhập trong tab tách biệt đã chuyển quyền điều khiển hoặc cung cấp đường vào QA do Vercel project owner cấp, không gửi token/mật khẩu vào chat.
- **P1 — chưa có nghiệm thu bắt buộc trên bản mới:** 14 hoạt động, online, AI, PWA/cache, responsive, performance và thiết bị vật lý chưa chạy trên đúng deployment SHA.
- **P1 — xác nhận email/recovery:** chờ Brevo SMTP do user cấu hình và gửi/nhận email thật.
- **P1 — gameplay online reward:** handoff Wave2 ghi `/api/rewards/claim` fail-closed 503 vì chưa có trusted verifier; tính năng thưởng online chưa đạt yêu cầu.
- **P1 — service DR:** SQL restore đã chứng minh nhưng object storage/Supabase services và khôi phục toàn dịch vụ chưa được diễn tập.
- **P1 — live admin:** danh tính admin staging chưa được chỉ định/positive flow chưa nghiệm thu; không cấp quyền trong lượt này.
- **P2 — recovery evidence chưa nằm trong commit:** script/evidence có diff working-tree so với 7096784; cần Lead review và commit cùng nhau.
- **P2 — hiệu năng/thiết bị:** chưa đo RAM/FPS/leak và chưa có Android/iPhone thật.
- Không xác nhận P0; toàn bộ release gate vẫn **FAIL/NOT READY** vì còn P1.

## Checklist người dùng — thiết bị thật

### Android Chrome (điện thoại thật)

- [ ] Ghi model, Android version, Chrome version, ngày/giờ, staging URL và deployment SHA.
- [ ] Mở staging HTTPS; kiểm tra 320/360/390 px tương ứng bằng thiết bị thật, safe area và landscape.
- [ ] Cài PWA từ Chrome; đóng/mở lại; tải scene và xác nhận tiến độ giữ nguyên.
- [ ] Thử đủ 14 hoạt động và hai map; đổi map giữa chừng và xác nhận tiến độ.
- [ ] Thử camera QR, lắc/nghiêng; từ chối quyền cảm biến/camera rồi xác nhận có thao tác thay thế.
- [ ] Thử audio sau gesture, mạng chậm, offline/online, reload và chuyển app nền rồi quay lại.
- [ ] Ghi video/ảnh, console/runtime errors, thời gian tải, RAM/FPS quan sát được và kết quả pass/fail cho từng bước.

### iPhone Safari (điện thoại thật)

- [ ] Ghi model, iOS version, Safari version, ngày/giờ, staging URL và deployment SHA.
- [ ] Mở HTTPS; kiểm tra notch/home indicator safe area, portrait/landscape, bàn phím và zoom.
- [ ] Add to Home Screen/PWA; force-close/reopen; kiểm tra tiến độ và cache.
- [ ] Thử đủ 14 hoạt động và hai map; kiểm tra scene art/load lỗi, mạng chậm và offline.
- [ ] Xin quyền motion/camera trong Safari; kiểm tra lắc/nghiêng/QR. Từ chối quyền rồi dùng thao tác thay thế.
- [ ] Thử audio sau user gesture; chuyển app nền, quay lại, reload và kiểm tra session/progress.
- [ ] Ghi video/ảnh, Safari console nếu truy cập được, lỗi runtime, thời gian tải và pass/fail cho từng bước.

**Phát hành:** không đề xuất cho đến khi các P1 đóng, Tab B chốt, full suite chạy trên commit sạch, staging SHA xác minh, luồng email/admin/reward được nghiệm thu và checklist thiết bị thật được hoàn thành. Không đánh dấu mobile pass từ giả lập.

## Cập nhật trạng thái sau tích hợp Wave4A — 2026-12-11

Phần audit ban đầu ở trên là snapshot lịch sử tại `70967842abc2e784a6db31bf54a7cda421601b3a`. Sau đó Wave4A tiến đến `6364b5b` (`docs(wave4b): record implementation handoff`). Phần này là cập nhật trạng thái đọc được sau đó; nó **không** phải kết quả chạy full Wave4D.

- `f24b31e` đã commit `scripts/db-recovery-rehearsal.mjs` cùng `docs/evidence/wave4a/db-recovery-verification.json`, test log và acceptance gates. Vì vậy điểm “evidence/script còn uncommitted” ở snapshot 709 đã được giải quyết. Recovery proof hiện hành ghi PASS, 65 bảng nguồn, 26 bảng LOC, 8 migration; fingerprint và catalog match. Giới hạn full Supabase DR vẫn còn: không backup/restore object storage hay các Supabase services.
- Tab B đã bàn giao commits gốc `948d327` (server-authoritative gameplay reward verifier) và `de7c8ab` (handoff). Trong Wave4A integration hiện quan sát được commit tương ứng `4e4fb8d` cho verifier và `6364b5b` ghi nhận handoff. Trạng thái 503 trong Wave2 handoff là lịch sử; **không** kết luận verifier hiện vẫn thiếu. D chưa xác minh API/DB verifier trên deployment staging mới.
- Wave4B handoff ghi các test isolated trên branch B (typecheck, lint, unit, DB, build); D không rerun các suite. Theo yêu cầu điều phối, D không chạy thêm full build/E2E; browser acceptance chính thức thuộc Lead sau khi deploy.
- Admin target đã được chỉ định bằng email nhưng tài khoản Auth chưa tồn tại. Không gắn blocker là “chưa chỉ định admin”; positive admin flow sẽ chờ account được tạo/xác nhận. D không cấp quyền.
- Brevo SMTP đang do user cấu hình; signup confirmation và password recovery email vẫn chưa được nghiệm thu.
- Lead có runner Vercel CLI dùng bypass tạm và thu hồi trong `finally`, nên D không yêu cầu user đăng nhập hay thêm credential. Lượt browser D trước đó chỉ xác nhận URL đang qua Vercel Authentication, sau đó đã dừng theo chỉ đạo; không dùng profile cá nhân, không tạo bypass và không thực hiện mutation.
- Baseline deployment vẫn cần Lead xác minh deployment SHA/READY sau tích hợp. Historical Wave2 evidence ngày 10/12 không chứng minh các commit 4A/4B mới đã được deploy hoặc pass.

### Điều chỉnh phân loại blocker

- Bỏ nhận định cũ rằng gameplay verifier còn thiếu; code đã được tích hợp theo commit mới, còn kiểm tra staging sau deploy chưa có trong Wave4D evidence này.
- Bỏ “thiếu chỉ định admin” làm blocker; email đã được chỉ định. Ghi đúng trạng thái: account chưa tồn tại, nên live positive admin flow đang chờ account/SMTP.
- Các P1 release gates còn lại: deployment SHA + real browser online acceptance chưa có bằng chứng mới; email verify/recovery đang chờ SMTP; kiểm thử iPhone/Android thật chưa làm; và full Supabase services/object-storage disaster recovery chưa diễn tập. Do đó **NOT READY** cho đến khi Lead cập nhật release record bằng kết quả chính thức.
- D không tuyên bố full E2E, live admin, email, thiết bị vật lý hoặc full service DR đã pass.
