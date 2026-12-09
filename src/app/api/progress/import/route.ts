import { apiError, apiJson, ApiFault, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ guestId?: unknown; progress?: unknown }>(request);
    if (typeof body.guestId !== "string" || !/^[0-9a-f-]{36}$/i.test(body.guestId) || !body.progress || typeof body.progress !== "object" || Array.isArray(body.progress) || JSON.stringify(body.progress).length > 60000) throw new ApiFault("INVALID_INPUT", "Dữ liệu khách không hợp lệ.");
    const { accessToken } = await requireUser();
    const rows = await rpc<Array<{ imported: boolean; data: Record<string, unknown>; revision: number }>>("loc_import_guest_progress", accessToken, { guest_key: body.guestId, progress_data: body.progress });
    if (!rows[0]) throw new ApiFault("INTERNAL", "Không trả về tiến độ đã đồng bộ.", 500);
    return apiJson({ imported: rows[0].imported, progress: rows[0].data, revision: rows[0].revision });
  } catch (error) { return apiError(error); }
}
