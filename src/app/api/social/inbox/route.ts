import { apiError, apiJson, ApiFault, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
type InboxRow = { id: number; kind: string; payload: Record<string, unknown>; created_at: string; read_at: string | null };
export async function GET() {
  try { const { accessToken } = await requireUser(); return apiJson(await rpc<InboxRow[]>("loc_list_inbox", accessToken)); }
  catch (error) { return apiError(error); }
}
export async function PATCH(request: Request) {
  try {
    requireSameOrigin(request);
    const { id } = await parseJson<{ id?: unknown }>(request);
    if (!Number.isSafeInteger(id) || Number(id)<1) throw new ApiFault("INVALID_INPUT", "Thông báo không hợp lệ.");
    const { accessToken } = await requireUser();
    await rpc("loc_mark_inbox", accessToken, { notification_id: id });
    return apiJson({ read: true });
  } catch (error) { return apiError(error); }
}
