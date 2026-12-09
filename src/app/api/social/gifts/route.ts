import { apiError, apiJson, ApiFault, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ receiverId?: unknown; itemId?: unknown; quantity?: unknown; message?: unknown; idempotencyKey?: unknown }>(request);
    if (typeof body.receiverId !== "string" || !/^\d{8}$/.test(body.receiverId) || typeof body.itemId !== "string" || !/^[a-z0-9_-]{1,48}$/.test(body.itemId) || !Number.isInteger(body.quantity) || (body.quantity as number)<1 || (body.quantity as number)>99 || typeof body.idempotencyKey !== "string" || !/^[0-9a-f-]{36}$/i.test(body.idempotencyKey) || (body.message !== undefined && (typeof body.message !== "string" || body.message.length>140)) ) throw new ApiFault("INVALID_INPUT", "Thông tin gửi quà chưa hợp lệ.");
    const { accessToken } = await requireUser();
    const giftId = await rpc<string>("loc_gift_item", accessToken, { player_code: body.receiverId, item: body.itemId, item_count: body.quantity, idempotency_key: body.idempotencyKey, note: body.message ?? "" });
    return apiJson({ giftId });
  } catch (error) { return apiError(error); }
}
