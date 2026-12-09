import { apiError, apiJson, ApiFault, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function DELETE(request: Request) {
  try {
    requireSameOrigin(request);
    const { playerId } = await parseJson<{ playerId?: unknown }>(request);
    if (typeof playerId !== "string" || !/^\d{8}$/.test(playerId)) throw new ApiFault("INVALID_INPUT", "ID người chơi không hợp lệ.");
    const { accessToken } = await requireUser();
    await rpc("loc_remove_friend", accessToken, { player_code: playerId });
    return apiJson({ removed: true });
  } catch (error) { return apiError(error); }
}
