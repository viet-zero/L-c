import { apiRoute } from "@/lib/api-handler";
import { requireSameOrigin, requireUser, rest, rpc } from "@/lib/supabase";
export async function GET(){return apiRoute(async()=>{const {user,accessToken}=await requireUser();return rest(`loc_inbox?select=id,sender_id,kind,payload,created_at,read_at&recipient_id=eq.${user.id}&order=created_at.desc&limit=100`,accessToken);});}
export async function PATCH(request:Request){return apiRoute(async()=>{requireSameOrigin(request);const {accessToken}=await requireUser();const body=await request.json() as {id?:unknown};if(!Number.isSafeInteger(body.id))throw new Error('invalid_inbox_id');await rpc('loc_mark_inbox_read',accessToken,{inbox_id:body.id});return {read:true};});}
