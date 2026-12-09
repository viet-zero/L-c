import { apiError, apiJson, ApiFault, mapRpcError, parseJson, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
type Transfer = { id: string; amount: number; recipient_id: string };
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ receiverId?: unknown; amount?: unknown; idempotencyKey?: unknown; message?: unknown }>(request);
    if (typeof body.receiverId !== "string" || !/^\d{8}$/.test(body.receiverId) || !Number.isInteger(body.amount) || (body.amount as number) < 1 || (body.amount as number) > 2000 || typeof body.idempotencyKey !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.idempotencyKey) || (body.message !== undefined && (typeof body.message !== "string" || body.message.length > 140))) throw new ApiFault("INVALID_INPUT", "Mã người nhận, số xu, khóa giao dịch hoặc lời chúc chưa hợp lệ.");
    const { accessToken } = await requireUser();
    const transfer = await rpc<Transfer>("loc_send_gift_by_code", accessToken, { player_code: body.receiverId, coins: body.amount, idempotency_key: body.idempotencyKey, note: body.message ?? "" });
    const wallet = await rpc<{ balance: number }>("loc_open_wallet", accessToken);
    return apiJson({ transferId: transfer.id, balance: Number(wallet.balance) });
  } catch (error) { try { mapRpcError(error); } catch (mapped) { return apiError(mapped); } }
}
