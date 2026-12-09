import { apiError, apiJson, ApiFault, parseJson, requireSameOrigin, requireUser, rest } from "@/lib/supabase";
export async function PATCH(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ displayName?: unknown; publicSpace?: unknown; friendVisits?: unknown }>(request);
    const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
    if (displayName.length<2 || displayName.length>32 || typeof body.publicSpace!=="boolean" || typeof body.friendVisits!=="boolean") throw new ApiFault("INVALID_INPUT", "Thiết lập hồ sơ chưa hợp lệ.");
    const { user, accessToken } = await requireUser();
    const result = await rest<Array<{ public_id: string; display_name: string; avatar_id: string; public_space_enabled: boolean; allow_friend_visits: boolean }>>(`loc_profiles?id=eq.${user.id}&select=public_id,display_name,avatar_id,public_space_enabled,allow_friend_visits`,accessToken,{
      method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify({display_name:displayName,public_space_enabled:body.publicSpace,allow_friend_visits:body.friendVisits}),
    });
    if (!result[0]) throw new ApiFault("NOT_FOUND","Không tìm thấy hồ sơ.",404);
    return apiJson({profile:{id:result[0].public_id,publicId:result[0].public_id,displayName:result[0].display_name,avatarId:result[0].avatar_id,publicSpaceEnabled:result[0].public_space_enabled,allowFriendVisits:result[0].allow_friend_visits}});
  } catch(error) { return apiError(error); }
}
