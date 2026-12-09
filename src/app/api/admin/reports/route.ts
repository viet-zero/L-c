import { apiRoute, requireAdmin } from "@/lib/api-handler";
import { requireSameOrigin, rpc } from "@/lib/supabase";
export async function GET() { return apiRoute(async () => { const { accessToken } = await requireAdmin(); return rpc("loc_admin_reports", accessToken); }); }
export async function PATCH(request: Request) { return apiRoute(async () => { requireSameOrigin(request); const { accessToken } = await requireAdmin(); const body = await request.json() as { id?: unknown; status?: unknown }; if (!Number.isSafeInteger(body.id) || typeof body.status !== "string") throw new Error("invalid_report_status"); await rpc("loc_admin_report_update", accessToken, { report_id: body.id, new_status: body.status }); return { updated: true }; }); }
