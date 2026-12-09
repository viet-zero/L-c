import { apiRoute, requireAdmin } from "@/lib/api-handler";
import { rpc } from "@/lib/supabase";
export async function GET() { return apiRoute(async () => { const { accessToken } = await requireAdmin(); return rpc("loc_admin_audit_list", accessToken); }); }
