LỘC — Vạn Giới Khai Xuân | Master plan V3
Chỉ thị chung cho mọi tab Codex
Làm trên repository hiện có D:/my_code/app_tet. Không xóa tính năng đang hoạt động, không reset Git, không ghi đè thay đổi của người khác. Báo cáo hiện tại cho biết có 14 điểm dừng, 6 NPC, 15 cá, chế độ khách, Next.js/TypeScript/Phaser, PWA và migration Supabase; đây là thông tin cần kiểm chứng, không phải kết quả nghiệm thu. Mục tiêu là app du xuân nhỏ gọn, không phải MMORPG. Hoàn thành nhiệm vụ bằng code và test, không chỉ viết tài liệu. Không tự khai báo đã chạy test nếu chưa chạy.
Trải nghiệm và phạm vi
Mobile dọc trước, desktop responsive. Trang chính là tranh làng Việt thu nhỏ, hotspot trực tiếp trên công trình, kéo/zoom tùy chọn, không bắt buộc điều khiển avatar. Chạm địa điểm mở cảnh riêng toàn màn hình; nút quay lại giữ vị trí map. Thanh HUD: ví, hồ sơ, túi đồ, bạn bè, cài đặt. Khách chơi ngay; đăng nhập để đồng bộ, chuyển xu và gửi quà. Giữ 14 hoạt động hiện có, nâng cấp theo cụm: đền quẻ, miếu Thần Tài, hồ câu, chùa bình an, miếu nhân duyên, hội xuân, nhà lì xì, nhà Bé Mùi, nhà ông đồ, cây điều ước. Có thư viện quẻ, cửa hàng trang trí, sổ du xuân, chia sẻ thiệp, sự kiện. Nhà riêng đơn giản là cảnh trang trí; không xây dựng tự do. Phòng chơi realtime là mở rộng sau khi các luồng chính ổn định.
Art direction
Tranh 2D/2.5D miniature Việt Nam, mái ngói, mai đào, cầu gỗ, hồ sen, đèn lồng; chibi nhất quán. Màu đỏ #8D1C2B, vàng #D4AD59, giấy #F8EACD, ngọc #397D68, đêm #241C35. Be Vietnam Pro, Noto Serif. Không dùng emoji thay asset cuối. Tách nền, vật thể, lớp ánh sáng, sprite, hiệu ứng. Asset tự tạo hoặc có giấy phép, manifest ghi nguồn/quyền. Không dùng ảnh tham khảo chưa có quyền làm asset phát hành.
Hợp đồng kiến trúc (tab 0 xác nhận trước khi chia)
Giữ stack hiện có nếu phù hợp. Next.js/React cho shell, hồ sơ, ví, đọc quẻ; Phaser cho cảnh/game cần animation. Supabase Auth/Postgres/RLS/Realtime. Không thêm dependency tùy tiện. Tab 0 ánh xạ các đường dẫn logic dưới đây vào cấu trúc thật và công bố CONTRACTS.md, OWNERSHIP.md. Các tab không tự sửa hợp đồng; yêu cầu thay đổi qua tab 0.
- Location: id ổn định, title, sceneId, activityIds, enabled. MapSkin: id, version, background, width, height, hotspots[{locationId,x,y,w,h}] tọa độ chuẩn hóa 0..1, layers, audio. SceneSkin: sceneId, themeId, assets, layers. Skin không chứa nghiệp vụ hoặc số dư.
- Environment: mode auto/manual, timezone, phase morning/day/sunset/night, blend, reducedMotion, audioEnabled. Auto dùng giờ thiết bị cho hình ảnh, giờ máy chủ cho phần thưởng. 05–10 sáng, 10–16 ngày, 16–18:30 chiều, còn lại đêm; chuyển màu liên tục, cập nhật khi resume.
- Activity: id, version, sceneId, input modes, start/finish, result, reward policy. Server quyết định phần thưởng online; client không gửi số xu đáng tin cậy. Guest progress riêng, không nhập số dư guest vào ví online.
- Wallet: integer Xu Lộc; transfer(receiverId,amount,idempotencyKey,message), history(cursor), balance. Gift và shop dùng giao dịch nguyên tử. Error chuẩn code/message/requestId. Không tiền thật, không cược bằng xu chuyển nhượng.
- Auth: guest/authenticated/loading; session server verified; profile id công khai riêng với email. Dữ liệu riêng tư mặc định. RLS deny-by-default; service key chỉ server.
- Event: activity.completed, wallet.updated, inventory.updated, scene.changed; không dùng event client để cấp thưởng.
Nghiệm thu toàn sản phẩm
1. Khách mở link và chơi 14 hoạt động cũ không lỗi; không bắt đăng nhập.
2. Hai skin khác hình/vị trí, cùng location IDs; đổi skin giữ tiến độ, ví, quẻ, cá. Hotspot chính xác khi resize/zoom.
3. Mọi cảnh chính có hình ảnh riêng, hoạt ảnh phù hợp, back, loading, error, reduced motion; không chỉ popup chung.
4. Hai tài khoản thật chuyển 100 xu: A giảm 100, B tăng 100; refresh và thiết bị khác đúng số dư; retry không trừ thêm; thiếu tiền/âm/tự gửi/không quyền bị từ chối.
5. Câu cá, rút quẻ, lắc cây, trò chơi có thao tác thực; kết quả và phần thưởng có giới hạn; quẻ không dự báo chắc chắn.
6. Android Chrome và iPhone Safari thật: chạm, zoom, quyền cảm biến, fallback, âm thanh, safe area, cài PWA; ghi rõ thiết bị và kết quả. Không thay thế bằng viewport giả.
7. Offline chỉ hoạt động khách/cache phù hợp; giao dịch online không giả thành công. Không lưu response riêng tư vào cache dùng chung.
8. Build, lint, typecheck, unit, integration, E2E; không lỗi nghiêm trọng; có ảnh chụp thật, log test, danh sách blocker.
9. Admin phân quyền server, nội dung draft/published, kiểm tra cấu hình skin và rollback phiên bản. Không lộ dữ liệu cá nhân.
10. Link HTTPS công khai chỉ sau khi có cấu hình hosting, Supabase và quyền triển khai; không tự mua dịch vụ.
Quy trình chia tab
Tab 0 chạy trước, audit và commit baseline/hợp đồng. Sau đó tạo branch/worktree riêng cho từng tab từ cùng baseline. Không chạy nhiều agent trong cùng working directory. Mỗi tab đọc MASTER và task của mình, báo file ownership, triển khai, test, commit riêng, ghi HANDOFF. Tab 0 merge từng branch, xử lý conflict và chạy regression. Không tự merge main từ tab con. Không sửa migration đã áp dụng; migration mới có tên duy nhất do tab 0 điều phối. Nếu thiếu secret, làm phần có thể kiểm thử và ghi blocker, không bịa kết quả. Không commit .env, token hoặc dữ liệu thật.
Thứ tự
Wave 0: tab 0. Wave 1 song song: tab 1 map, tab 2 auth/economy, tab 3 fortune, tab 4 fishing/ritual, tab 5 festival, tab 6 art. Wave 2: tab 7 social/shop/admin sau hợp đồng và backend; tab 8 QA sau khi merge từng lát. Tab 0 tích hợp liên tục. Nếu chỉ có 3 tab, gom 1+6, 3+4+5, 2+7; tab 0 điều phối tuần tự. Không hứa hoàn thành trong một lượt nếu thiếu quyền, asset hoặc môi trường.
