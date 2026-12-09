# Baseline Wave 0

- Repository LỘC tại `D:/my_code/app_tet` chưa có metadata Git khi bắt đầu audit. Commit cục bộ `fdf3ebe` lưu snapshot 53 file trước khi tích hợp. Wave 0 được triển khai tại worktree riêng trên nhánh `loc/tab-0-foundation`.
- Baseline ban đầu có lệnh dev, build, start và typecheck. Build production thành công. Bản gốc không có lệnh lint hay test trong package.
- Snapshot Wave 0: `npm run build` PASS, `npm run typecheck` PASS. Build có route `/` và `/_not-found`.
- `npm test` PASS 6/6: 5 bài registry, tọa độ, môi trường, state khách và adapter; 1 bài SQL trên PGlite. SQL kiểm tra chuyển 100 xu, retry, số âm, tự chuyển, thiếu số dư, đọc riêng theo tài khoản, ghi bút toán và seed. Hai danh tính Auth là dữ liệu thử của harness.
- `npm run test:e2e` PASS 1/1 trên Microsoft Edge với viewport 390×844 mô phỏng. Thực hiện đủ 14 hoạt động, thử các nút camera, nhận Dấu Du Xuân, đổi skin giữ tiến độ và tải lại trang khách khi ngắt mạng. Ảnh map và hồ câu được chụp từ chính phiên kiểm tra.
- Node có cảnh báo về việc nhận diện module TypeScript trong test. Lint chưa có script. Android/iPhone thật, Supabase Auth thật, đồng bộ hai thiết bị, kiểm thử giao dịch đồng thời và phát hành HTTPS vẫn là mốc nghiệm thu sau.
- Thư mục chính có các thay đổi Wave 1 đang phát triển. Commit này chỉ chứa phần Wave 0 từ worktree, không nhập thay đổi của các chat khác.
