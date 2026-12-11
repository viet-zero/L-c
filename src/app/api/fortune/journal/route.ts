import { apiError, apiJson, ApiFault, parseJson, requireSameOrigin, requireUser, rest } from "../../../../lib/supabase";

type Row = { entry_id: string; title: string; category: string; detail: string; favorite: boolean; created_at: string };
export async function GET() {
  try {
    const { user, accessToken } = await requireUser();
    const query = new URLSearchParams({ select: "entry_id,title,category,detail,favorite,created_at", player_id: `eq.${user.id}`, order: "created_at.desc", limit: "50" });
    const rows = await rest<Row[]>(`loc_fortune_journal?${query}`, accessToken);
    return apiJson({ ownerId: user.id, entries: rows.map(row => ({ id: row.entry_id, title: row.title, category: row.category, detail: row.detail, favorite: row.favorite, createdAt: row.created_at })) });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ ownerId?: unknown; entries?: unknown }>(request);
    if (!Array.isArray(body.entries) || body.entries.length > 50) throw new ApiFault("INVALID_INPUT", "Danh sách lịch sử không hợp lệ.");
    if (typeof body.ownerId !== "string" || body.ownerId.length > 64) throw new ApiFault("INVALID_INPUT", "Thiếu chủ sở hữu lịch sử.");
    const entries = body.entries.map((item): Row => {
      if (!item || typeof item !== "object") throw new ApiFault("INVALID_INPUT", "Mục lịch sử không hợp lệ.");
      const value = item as Record<string, unknown>;
      if (typeof value.id !== "string" || value.id.length > 100 || typeof value.title !== "string" || !value.title.trim() || value.title.length > 180
        || typeof value.category !== "string" || !value.category.trim() || value.category.length > 100 || typeof value.detail !== "string" || value.detail.length > 1200
        || typeof value.createdAt !== "string" || !Number.isFinite(Date.parse(value.createdAt))) throw new ApiFault("INVALID_INPUT", "Nội dung lịch sử không hợp lệ.");
      return { entry_id: value.id, title: value.title, category: value.category, detail: value.detail, favorite: value.favorite === true, created_at: new Date(value.createdAt).toISOString() };
    });
    const { user, accessToken } = await requireUser();
    if (body.ownerId !== user.id) throw new ApiFault("FORBIDDEN", "Phiên đăng nhập đã đổi tài khoản. Hãy tải lại lịch sử.", 403);
    if (entries.length) await rest<unknown>("loc_fortune_journal?on_conflict=player_id,entry_id", accessToken, {
      method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(entries.map(entry => ({ ...entry, player_id: user.id, updated_at: new Date().toISOString() }))),
    });
    return apiJson({ saved: entries.length });
  } catch (error) { return apiError(error); }
}
