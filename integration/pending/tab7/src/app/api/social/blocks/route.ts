import { apiRoute, uuid } from "@/lib/api-handler";
import { requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function POST(request: Request) { return apiRoute(async () => { requireSameOrigin(request); const { accessToken }=await requireUser(); const body=await request.json() as {target?:unknown,action?:unknown}; if(!uuid(body.target)||!['block','unblock'].includes(String(body.action))) throw new Error('invalid_block'); await rpc(body.action==='block'?'loc_block_user':'loc_unblock_user',accessToken,{target:body.target}); return {ok:true}; }); }
