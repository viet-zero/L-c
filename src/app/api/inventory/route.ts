import { apiError, apiJson, requireUser, rest } from "@/lib/supabase";
export async function GET() {
  try {
    const { user, accessToken } = await requireUser();
    const query = new URLSearchParams({ select: "item_id,quantity,updated_at", player_id: `eq.${user.id}`, quantity: "gt.0", order: "updated_at.desc" });
    return apiJson({ items: await rest(query.toString().replace(/^/, "loc_inventory?"), accessToken) });
  } catch (error) { return apiError(error); }
}
