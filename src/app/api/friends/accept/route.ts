import { apiError, apiJson, ApiFault, mapRpcError, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const { requestId } = await parseJson<{ requestId?: unknown }>(request);
    if (!Number.isSafeInteger(requestId) || Number(requestId) < 1) throw new ApiFault("INVALID_INPUT", "Lời mời kết bạn không hợp lệ.");
    const { accessToken } = await requireUser();
    await rpc<boolean>("loc_accept_friend", accessToken, { request_id: requestId });
    return apiJson({ accepted: true });
  } catch (error) { try { mapRpcError(error); } catch (mapped) { return apiError(mapped); } }
}
