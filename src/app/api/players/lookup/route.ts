import { apiError, apiJson, ApiFault, requireUser, rpc } from "@/lib/supabase";
type Player = { player_id: string; public_id: string; display_name: string; avatar_id: string };
export async function GET(request: Request) {
  try {
    const code = new URL(request.url).searchParams.get("id");
    if (!code || !/^\d{8}$/.test(code)) throw new ApiFault("INVALID_INPUT", "ID người chơi cần gồm 8 chữ số.");
    const { accessToken } = await requireUser();
    const players = await rpc<Player[]>("loc_lookup_player", accessToken, { player_code: code });
    if (!players[0]) throw new ApiFault("NOT_FOUND", "Không tìm thấy người chơi.", 404);
    return apiJson({ player: { id: players[0].public_id, displayName: players[0].display_name, avatarId: players[0].avatar_id } });
  } catch (error) { return apiError(error); }
}
