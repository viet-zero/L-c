# Bản đồ làng xuân

Bốn cụm: mái đình và bàn ông đồ phía trên trái, chợ hoa bên phải, sân hội phía dưới trái, hồ sen bên dưới phải. Gốc đào ở trung tâm nối các cụm. Miếu nhỏ, bến cá, cổng làng và góc nghỉ của Bé Mùi nằm dọc tuyến đường.

Điểm dừng có vị trí phần trăm ảnh để khớp khi pan/zoom. Có tìm đường bằng danh sách, nút thu phóng, đặt lại góc nhìn, kéo chuột hoặc chụm tay. Chạm nền hoặc dùng phím mũi tên khi bản đồ có tiêu điểm để đi dạo.

## Làng Xuân trên mây

`src/festival/world.ts` lưu hai bộ khung cảnh làng. Mỗi bộ có ảnh, điểm dừng, đường, lớp che và vị trí hiệu ứng riêng. Cảnh chơi truy xuất bằng ID ổn định từ `src/festival/scenes.ts`. Người chơi đổi làng trong Tùy chọn và vẫn dùng cùng một Sổ du xuân.

Tại bản đồ, nhân vật đi qua các đoạn đường đã đặt theo tranh. Công trình và cây lớn được tách lớp hiển thị để che nhân vật khi đi phía sau. Chọn một địa điểm cho nhân vật bước đến trong tối đa khoảng 1,5 giây rồi mở khung cảnh. Có thể mở ngay từ danh sách hoặc bật giảm chuyển động.

Khung cảnh và bản đồ dùng chung bốn mốc thời gian theo giờ thiết bị. Người chơi có thể chọn một mốc thủ công. Bốn cảnh rút quẻ, miếu Thần Tài, hồ câu và miếu An Nhiên dùng ảnh riêng được tải khi vào cảnh.
