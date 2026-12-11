import { apiError, ApiFault, requireSameOrigin, requireUser } from "@/lib/supabase";
import { activityDefinitions } from "@/contracts/activities";
import { mapRpcError, parseJson, rpc, apiJson } from "@/lib/supabase";
type ClaimResult = { balance: number; reward: number; item_id: string | null; replayed: boolean };
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ activityId?: unknown; nonce?: unknown }>(request);
    if (typeof body.activityId !== "string" || activityDefinitions[body.activityId as keyof typeof activityDefinitions]?.rewardPolicy !== "skill-xu"
      || typeof body.nonce !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.nonce)) {
      throw new ApiFault("INVALID_INPUT", "Phiên thưởng không hợp lệ.");
    }
    const { accessToken } = await requireUser();
    const rows = await rpc<ClaimResult[]>("loc_claim_activity_reward", accessToken, { activity: body.activityId, activity_nonce: body.nonce });
    if (!rows[0] || !Number.isSafeInteger(Number(rows[0].balance))) throw new ApiFault("UNAVAILABLE", "Chưa xác nhận được biên nhận thưởng.", 503);
    return apiJson({ balance: Number(rows[0].balance), reward: rows[0].reward, itemId: rows[0].item_id, replayed: rows[0].replayed });
  } catch (error) { try { mapRpcError(error); } catch (mapped) { return apiError(mapped); } }
}
