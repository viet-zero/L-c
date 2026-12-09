import { activityDefinitions } from "@/contracts/activities";
import { apiError, apiJson, ApiFault, mapRpcError, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ activityId?: unknown; nonce?: unknown }>(request);
    if (typeof body.activityId !== "string" || !Object.hasOwn(activityDefinitions, body.activityId) || typeof body.nonce !== "string" || !/^[0-9a-f-]{36}$/i.test(body.nonce)) throw new ApiFault("INVALID_INPUT", "Phiên thưởng không hợp lệ.");
    const { accessToken } = await requireUser();
    const balance = await rpc<number>("loc_claim_activity_reward", accessToken, { activity: body.activityId, activity_nonce: body.nonce });
    return apiJson({ balance: Number(balance) });
  } catch (error) { try { mapRpcError(error); } catch (mapped) { return apiError(mapped); } }
}
