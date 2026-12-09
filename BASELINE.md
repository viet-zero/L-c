# Baseline và bằng chứng

Audit hiện tại: Git root hợp lệ, branch lúc bắt đầu `main`,HEAD fdf3ebe.7worktree cũ cùng a714f22 và sạch;root có thay đổi chưa commit đã bảo toàn qua5commit chức năng. Bản kiểm tra cố định tách sang `loc/wave1-verified`;root vẫn đang thay đổi theo user. Lần audit cũ từng thiếu `.git` không còn áp dụng.

Baseline trước chỉnh tích hợp: `npm run typecheck` đạt,7test fishing/privacy sẵn có đạt. Package chưa có scripts lint/unit/database/E2E mặc dù source test ở commit Wave0 có sẵn; các test Wave0 đã khôi phục có chọn lọc, không merge mù.

Kiểm tra cuối ở worktree độc lập được ghi trong `docs/evidence/*.log`. Xem `docs/INTEGRATION_HANDOFF.md` để biết phạm vi, môi trường, ảnh và blocker. Không coi build thành công là nghiệm thu sản phẩm online.
