import { apiRoute } from "@/lib/api-handler";
import { requireUser, rest } from "@/lib/supabase";
export async function GET(){return apiRoute(async()=>{const {accessToken}=await requireUser();const catalog=await rest('loc_catalog?select=sku,category,name,description,asset,price&published=eq.true&order=category,name',accessToken);return {catalog};});}
