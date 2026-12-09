import { apiError, apiJson, parseJson, requireSameOrigin, requireUser, rest } from "@/lib/supabase";
export async function GET() {
  try {
    const { user, accessToken } = await requireUser();
    const rows = await rest<Array<{ public_id: string; display_name: string; avatar_id: string; joined_at: string; public_space_enabled: boolean; allow_friend_visits: boolean }>>(`loc_profiles?select=public_id,display_name,avatar_id,joined_at,public_space_enabled,allow_friend_visits&id=eq.${user.id}&limit=1`, accessToken);
    if (!rows[0]) throw new Error("profile_missing");
    return apiJson({ profile: { id: rows[0].public_id, publicId: rows[0].public_id, displayName: rows[0].display_name, avatarId: rows[0].avatar_id, joinedAt: rows[0].joined_at, publicSpaceEnabled: rows[0].public_space_enabled, allowFriendVisits: rows[0].allow_friend_visits } });
  } catch (error) { return apiError(error); }
}
export async function PATCH(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ displayName?: unknown; avatarId?: unknown }>(request);
    const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
    const avatarId = body.avatarId;
    if (displayName.length < 2 || displayName.length > 32 || typeof avatarId !== "string" || !/^spring-(0[1-9]|1[0-2])$/.test(avatarId)) throw new Error("invalid_profile");
    const { user, accessToken } = await requireUser();
    const rows = await rest<Array<{ public_id: string; display_name: string; avatar_id: string }>>(`loc_profiles?id=eq.${user.id}&select=public_id,display_name,avatar_id`, accessToken, {
      method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ display_name: displayName, avatar_id: avatarId }),
    });
    if (!rows[0]) throw new Error("profile_missing");
    return apiJson({ profile: { id: rows[0].public_id, publicId: rows[0].public_id, displayName: rows[0].display_name, avatarId: rows[0].avatar_id } });
  } catch (error) { return apiError(error); }
}
