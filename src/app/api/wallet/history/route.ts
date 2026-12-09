import { apiError, apiJson, ApiFault, requireUser, rest } from "@/lib/supabase";
type Ledger = { id: string; amount: string | number; kind: string; created_at: string };
export async function GET(request: Request) {
  try {
    const { user, accessToken } = await requireUser();
    const url = new URL(request.url);
    const cursor = url.searchParams.get("cursor");
    if (cursor && !/^\d{1,18}$/.test(cursor)) throw new ApiFault("INVALID_INPUT", "Mốc lịch sử không hợp lệ.");
    const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") ?? 25) || 25));
    const query = new URLSearchParams({ select: "id,amount,kind,created_at", player_id: `eq.${user.id}`, order: "id.desc", limit: String(limit + 1) });
    if (cursor) query.set("id", `lt.${cursor}`);
    const rows = await rest<Ledger[]>(`loc_ledger?${query}`, accessToken);
    const page = rows.slice(0, limit);
    return apiJson({ entries: page.map(row => ({ id: row.id, amount: Number(row.amount), kind: row.kind, createdAt: row.created_at })), nextCursor: rows.length > limit ? page.at(-1)?.id ?? null : null });
  } catch (error) { return apiError(error); }
}
