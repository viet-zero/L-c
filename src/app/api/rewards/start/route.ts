import { activityDefinitions } from "@/contracts/activities";
import { apiError, apiJson, ApiFault, mapRpcError, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
type Nonce = { activity_nonce: string; expires_at: string };
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ activityId?: unknown }>(request);
    if (typeof body.activityId !== "string" || activityDefinitions[body.activityId as keyof typeof activityDefinitions]?.rewardPolicy !== "skill-xu") throw new ApiFault("INVALID_INPUT", "Hoạt động này không có thưởng Xu trực tuyến.");
    const { accessToken } = await requireUser();
    const result = await rpc<Nonce[]>("loc_begin_activity", accessToken, { activity: body.activityId });
    if (!result[0]) throw new ApiFault("INTERNAL", "Chưa tạo được phiên hoạt động.", 500);
    return apiJson({ nonce: result[0].activity_nonce, expiresAt: result[0].expires_at });
  } catch (error) { try { mapRpcError(error); } catch (mapped) { return apiError(mapped); } }
}
