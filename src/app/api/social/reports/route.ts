import { apiError, apiJson, ApiFault, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ playerId?: unknown; category?: unknown; details?: unknown }>(request);
    if (typeof body.playerId !== "string" || !/^\d{8}$/.test(body.playerId) || !["spam","harassment","inappropriate","other"].includes(String(body.category)) || typeof body.details !== "string" || body.details.trim().length<1 || body.details.length>500) throw new ApiFault("INVALID_INPUT", "Thông tin báo cáo chưa hợp lệ.");
    const { accessToken } = await requireUser();
    const reportId = await rpc<number>("loc_create_report", accessToken, { player_code: body.playerId, report_category: body.category, report_details: body.details });
    return apiJson({ reportId });
  } catch (error) { return apiError(error); }
}
