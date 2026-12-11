import { apiError, apiJson, requireUser, rest } from "@/lib/supabase";

type Metadata = { display_name: string; category: string; tradeable: boolean; asset: string };
type Row = { item_id: string; quantity: number; updated_at: string; loc_item_catalog: Metadata | null };
export async function GET() {
  try {
    const { user, accessToken } = await requireUser();
    const query = new URLSearchParams({ select: "item_id,quantity,updated_at,loc_item_catalog(display_name,category,tradeable,asset)", player_id: `eq.${user.id}`, quantity: "gt.0", order: "updated_at.desc" });
    const rows = await rest<Row[]>(`loc_inventory?${query}`, accessToken);
    return apiJson({ items: rows.map(({ loc_item_catalog: metadata, ...item }) => ({
      ...item, display_name: metadata?.display_name ?? "Vật phẩm sưu tập", category: metadata?.category ?? "Bộ sưu tập",
      tradeable: metadata?.tradeable ?? false, asset: metadata?.asset ?? "/assets/items-atlas.webp",
    })) });
  } catch (error) { return apiError(error); }
}
