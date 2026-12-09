import { apiRoute } from "@/lib/api-handler";
import { requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function DELETE(request:Request){return apiRoute(async()=>{requireSameOrigin(request);const {accessToken}=await requireUser();const body=await request.json() as {playerId?:unknown};if(typeof body.playerId!=='string'||!/^\d{8}$/.test(body.playerId))throw new Error('invalid_friend');await rpc('loc_remove_friend',accessToken,{player_code:body.playerId});return {removed:true};});}
