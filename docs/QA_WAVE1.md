# QA Wave1 — snapshot đã kiểm tra

Ngày2026-12-09;branch loc/wave1-verified. Build và E2E chạy ở worktree riêng cùng source hashes trong evidence/source-hashes.json.

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
|TypeScript|PASS|evidence/typecheck.log|
|ESLint|PASS|evidence/lint.log|
|Unit/contract|17/17 PASS|evidence/unit.log|
|Database/PGlite|1suite PASS,migrations001..004|evidence/database.log|
|Production build|PASS|evidence/build.log|
|BrowserE2E|PASS,14hoạt động|evidence/e2e.log|

Edge158.0.4370.61 trênWindows,viewport390x844 cótouch vàdesktop1440x1000. Chạy luồng thực từ UI: gói bánh/lìxì,xin chữ,câu cá(hụt/câu/giữ/thả),hoađăng,câyước,lân,bầucua,quanhọ,bàichòi,tìmbảovật,BéMùi,ThầnTài,cảm biến từ chối,quẻ sáng tác/6hào/chỉđỏ,5nghi thức. Đổi skin vàreload so deep equality toàn guest progress;hồđêm đúng asset;reloadoffline/chơi tiếp;back/URL sai;API401/403 vàno-store. Không có pageerror.

Ảnh thật tại evidence/screenshots/:map-390,fishing-390,fortune-390,pet-390,pond-night-390,map-desktop. Đã xem ảnh map mobile/desktop vàhồđêm;map còn nhãn ẩn/tooltip theo thiết kế hiện tại,art clearance vẫn làblocker release.

Database dùngAuth stub tương thích trườngraw_user_meta_data;không cótài khoản người thật. Kiểm traRLS,100xuA→B,retry,conflict,âm,tựgửi,thiếntiền,block,nonce replay vàquyềnclaim chỉserver,audit/outbox. Không tuyên bốconcurrency nhiều kết nối haySupabaseonline.

Các lỗi phát hiện đã sửa:engine mới chưa gọiUI,catalog dùngassetSVGkhông tồn tại,manifest/runtimehitarea khác nhau,history không ngheback từroot vàđóngcảnh quay vềcảnhtrước,offline thiếuscene/atlas,claimreward client cóthể tựgọi,JSONguestsaikiểu làmUIcrash,typingAuthsession,ritualcount4trongkhi có5actions. Socialschema xungđột được bảo lưupending,khôngapplychung.

Giới hạn vàhướng làm tiếp theoCONTRACTS.md,OWNERSHIP.md,INTEGRATION_HANDOFF.md vàRELEASE_CHECKLIST.md. Root/các tab còn chạy làcông việc tiếp theo,không thuộcchứng nhận snapshot này. Danh sáchfile: evidence/changed-files.txt;worktrees tiếp theo:evidence/next-worktrees.json.
