import { apiError, apiJson, ApiFault, mapRpcError, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
type FriendRow = { public_id: string; display_name: string; avatar_id: string };
type RequestRow = { request_id: number; player_code: string; display_name: string; avatar_id: string; direction: "incoming" | "outgoing"; created_at: string };
export async function GET() {
  try {
    const { accessToken } = await requireUser();
    const [friends, requests] = await Promise.all([
      rpc<FriendRow[]>("loc_list_friends", accessToken),
      rpc<RequestRow[]>("loc_list_friend_requests", accessToken),
    ]);
    return apiJson({ friends: friends.map(f => ({ id: f.public_id, displayName: f.display_name, avatarId: f.avatar_id })), requests: requests.map(r => ({ id: r.request_id, playerId: r.player_code, displayName: r.display_name, avatarId: r.avatar_id, direction: r.direction, createdAt: r.created_at })) });
  } catch (error) { return apiError(error); }
}
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const { playerId } = await parseJson<{ playerId?: unknown }>(request);
    if (typeof playerId !== "string" || !/^\d{8}$/.test(playerId)) throw new ApiFault("INVALID_INPUT", "ID người chơi cần gồm 8 chữ số.");
    const { accessToken } = await requireUser();
    const requestId = await rpc<number>("loc_request_friend", accessToken, { player_code: playerId });
    return apiJson({ requestId });
  } catch (error) { try { mapRpcError(error); } catch (mapped) { return apiError(mapped); } }
}
