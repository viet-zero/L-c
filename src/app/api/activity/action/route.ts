import { activityDefinitions } from "@/contracts/activities";
import { ApiFault, apiError, apiJson, mapRpcError, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
import { uuid } from "@/lib/api-handler";

type ActionResult = { accepted: boolean; completed: boolean; game_step: number; wait_ms: number };
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ activityId?: unknown; nonce?: unknown; eventKey?: unknown; action?: unknown }>(request);
    if (typeof body.activityId !== "string" || activityDefinitions[body.activityId as keyof typeof activityDefinitions]?.rewardPolicy !== "skill-xu"
      || !uuid(body.nonce) || !uuid(body.eventKey) || typeof body.action !== "string" || body.action.length < 1 || body.action.length > 100) {
      throw new ApiFault("INVALID_INPUT", "Bước chơi không hợp lệ.");
    }
    const { accessToken } = await requireUser();
    const rows = await rpc<ActionResult[]>("loc_submit_activity_event", accessToken, {
      activity: body.activityId, activity_nonce: body.nonce, event_key: body.eventKey, action: body.action,
    });
    if (!rows[0]) throw new ApiFault("UNAVAILABLE", "Chưa xác nhận được bước chơi.", 503);
    return apiJson({ accepted: rows[0].accepted, completed: rows[0].completed, step: rows[0].game_step, waitMs: rows[0].wait_ms });
  } catch (error) { try { mapRpcError(error); } catch (mapped) { return apiError(mapped); } }
}
