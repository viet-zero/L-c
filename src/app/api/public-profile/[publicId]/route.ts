import { apiError, apiJson, ApiFault, supabaseConfig } from "@/lib/supabase";
export async function GET(request: Request, context: { params: Promise<{ publicId: string }> }) {
  try {
    const { publicId } = await context.params;
    if (!/^\d{8}$/.test(publicId)) throw new ApiFault("NOT_FOUND", "Không tìm thấy không gian này.", 404);
    const { url, key } = supabaseConfig();
    const raw = request.headers.get("cookie")?.match(/(?:^|;\s*)loc-access=([^;]+)/)?.[1];
    const access = raw ? decodeURIComponent(raw) : undefined;
    const response = await fetch(`${url}/rest/v1/rpc/loc_public_profile`, { method: "POST", headers: { apikey: key, ...(access ? { Authorization: `Bearer ${access}` } : {}), "Content-Type": "application/json" }, body: JSON.stringify({ player_code: publicId }), cache: "no-store" });
    if (!response.ok) throw new ApiFault("NOT_FOUND", "Không gian này riêng tư hoặc không tồn tại.", 404);
    const result = await response.json();
    const row = Array.isArray(result) ? result[0] : result;
    if (!row) throw new ApiFault("NOT_FOUND", "Không gian này riêng tư hoặc không tồn tại.", 404);
    return apiJson({ profile: { id: row.public_id, displayName: row.display_name, avatarId: row.avatar_id, progress: row.progress, inventory: row.inventory ?? [] } });
  } catch (error) { return apiError(error); }
}
