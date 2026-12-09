import { apiError, apiJson, rest, supabaseConfig } from "@/lib/supabase";
export async function GET() {
  try {
    const { url, key } = supabaseConfig();
    const response = await fetch(`${url}/rest/v1/loc_item_catalog?select=item_id,display_name,price,tradeable,category,description,asset&enabled=eq.true&order=price.asc`, { headers: { apikey: key }, cache: "no-store" });
    if (!response.ok) throw new Error("catalog_unavailable");
    return apiJson({ items: await response.json() });
  } catch (error) { return apiError(error); }
}
