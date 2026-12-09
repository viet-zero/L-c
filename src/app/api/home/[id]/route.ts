import { apiRoute } from "@/lib/api-handler";
import { requireUser, rpc } from "@/lib/supabase";
type Context={params:Promise<{id:string}>};
export async function GET(_request:Request,context:Context){return apiRoute(async()=>{const {accessToken}=await requireUser();const {id}=await context.params;if(!/^LOC-[0-9A-F]{10}$/i.test(id))throw new Error('invalid_profile');return rpc('loc_view_space',accessToken,{target_public_id:id});});}
