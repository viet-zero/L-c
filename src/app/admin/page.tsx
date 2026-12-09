import { apiError, ApiFault, requireUser, rpc } from "@/lib/supabase";
import AdminConsole from "./admin-console";

export default async function AdminPage() {
  try {
    const { accessToken } = await requireUser();
    if (!await rpc<boolean>("loc_is_admin", accessToken)) return <main><h1>Không có quyền quản trị</h1><p>Tài khoản này không nằm trong danh sách quản trị viên.</p><a href="/">Về làng</a></main>;
    return <AdminConsole />;
  } catch (error) {
    const response = apiError(error);
    const data = await response.json();
    const fault = error instanceof ApiFault ? error.message : "Dịch vụ quản trị chưa sẵn sàng.";
    return <main><h1>Quản trị LỘC</h1><p>{fault}</p><a href="/">Về làng</a><small hidden>{data.error?.requestId}</small></main>;
  }
}
