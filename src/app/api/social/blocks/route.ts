import { apiError, apiJson, ApiFault, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const { playerId, action } = await parseJson<{ playerId?: unknown; action?: unknown }>(request);
    if (action !== "block" || typeof playerId !== "string" || !/^\d{8}$/.test(playerId)) throw new ApiFault("INVALID_INPUT", "Thông tin chặn người chơi chưa hợp lệ.");
    const { accessToken } = await requireUser();
    await rpc("loc_block_player", accessToken, { player_code: playerId });
    return apiJson({ blocked: true });
  } catch (error) { return apiError(error); }
}
