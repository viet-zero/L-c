# IMPLEMENTATION ROADMAP — sau kiểm thử cloud

1. Đạt: tích hợp maps/14activities/15 fish/fortune/ritual/pet/audio/art và online source; local UI/offline E2E.
2. Đạt: Supabase link,8 migration/seed, Auth URL/security config tối thiểu, Publishable Key mới, real login/logout/refresh, RLS, wallet/concurrency/refund, import, shop/gifts/friends/inventory và HTTPS UI.
3. Tiếp theo — Auth/mail: người quản lý cấu hình Custom SMTP, áp template và xác minh signup/email/recovery thật; code Auth chỉ thay theo ownership.
4. Tiếp theo — Admin: nhận Auth UUID được chỉ định; grant an toàn và kiểm positive publish/revoke/rollback, giữ audit.
5. Tiếp theo — QA: thiết bị vật lý, camera/motion, keyboard/Safari, SW/offline và rollback rehearsal. Không coi viewport Edge là thiết bị thật.
6. Lead: Git push142d654 đã tự gán canonical Preview đúng SHA/READY; tiếp tục đối chiếu khi tích hợp, giữ shared shell/lockfile/migration prefix008; tiếp nhận các tab bằng commit và review, không ghi ngược toàn worktree vào root dirty.
7. Production chỉ sau checklist RELEASE_READINESS.md và chấp thuận riêng. Source trusted activity reward verifier vẫn chưa có; không báo cấp thưởng thành công giả.
