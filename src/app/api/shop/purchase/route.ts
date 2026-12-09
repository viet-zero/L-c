import { apiError, apiJson, ApiFault, mapRpcError, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ itemId?: unknown; quantity?: unknown; idempotencyKey?: unknown }>(request);
    if (typeof body.itemId !== "string" || !/^[a-z0-9_-]{1,48}$/.test(body.itemId) || !Number.isInteger(body.quantity) || (body.quantity as number)<1 || (body.quantity as number)>99 || typeof body.idempotencyKey !== "string" || !/^[0-9a-f-]{36}$/i.test(body.idempotencyKey)) throw new ApiFault("INVALID_INPUT", "Thông tin mua hàng chưa hợp lệ.");
    const { accessToken } = await requireUser();
    const result = await rpc<Array<{ order_id: string; balance: number }>>("loc_shop_purchase", accessToken, { item: body.itemId, item_count: body.quantity, idempotency_key: body.idempotencyKey });
    return apiJson(result[0] ?? { orderId: null, balance: null });
  } catch (error) { try { mapRpcError(error); } catch (mapped) { return apiError(mapped); } }
}
