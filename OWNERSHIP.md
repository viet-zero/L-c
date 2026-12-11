# OWNERSHIP — Wave4A, 2026-12-11

Lead: branch `codex/wave4a-integration`, checkout `C:/Users/MyLaptop/.codex/worktrees/loc-v3-wave4a-integration/app_tet`. Nhánh staging đang phục vụ là `loc/wave2-online`; chỉ fast-forward khi checkout sạch, không chép toàn thư mục vào root D:/my_code/app_tet có thay đổi.

| Owner | File/phạm vi | Bàn giao đã nhận |
|---|---|---|
| A lead | package/lockfile,shared shell/contracts/lib,env/.gitignore,Next/Vercel/CI,deploy configs,scripts,test wrapper,supabase/operations,migration apply,RELEASE/GAP/HANDOFF | Checkpoint,metadata inventory,provider error mapping,cached image fix,real-service tests,recovery |
| B gameplay | activity/rewards API routes,useServerReward,Activity/fishing; Festival/LocationScene/contracts/lib/runner qua lead review | codex/wave4b-gameplay-rewards:948d327/de7c8ab; migration202612110001 đã áp |
| C fortune | fortune UI,journal/API,fortune tests; AccountPanel/session event và shared tests qua lead review | codex/wave4c:fadbaba/01632df; migration202612110002 đã áp |
| D QA | docs/HANDOFF_WAVE4D.md và evidence review riêng; không sửa production source hoặc mutate cloud | codex/wave4d-qa:b6ce61f/5ffcf18; scope read-only recovery,không thay lead full E2E |
| User/operator | Brevo SMTP/sender/domain,Auth email confirmation,designated admin identity/credentials,physical devices | Không gửi secret qua chat hoặc Git |

Lead đã thêm202612110003_owned_inventory_metadata.sql sau kiểm RLS owner/other/anon và disabled purchase. Migration prefix tiếp theo **202612110004_***. Prefix cũ202612100008 chưa dùng được nghỉ; không thêm backdated migration sau chuỗi đã áp. Không sửa11 migration đã apply,không tab nào apply cloud hoặc grant admin riêng.

Các worktree Wave2 mail/admin/QA và nhánh Wave0/Wave1 là checkpoint cũ; không tự merge/rebase/reset. B/C/D giữ commit riêng; phát triển lượt kế tiếp nhận baseline lead qua review. Nếu worktree có file untracked,giữ lại và đối chiếu hash/commit trước mọi fast-forward. Root27status entries/52file snapshots được giữ nguyên.

Không copy .env.local/credential sang tab khác. Secrets chỉ ở ignored local settings/dashboard; SMTP không thuộc ownership source. Shared files và lockfile giữ lead để tránh nhiều tab cùng sửa. Mỗi bàn giao cần commit,file list,test log,ảnhUI khi có,blocker và hướng tích hợp.
