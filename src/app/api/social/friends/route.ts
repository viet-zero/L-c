import { apiRoute, uuid } from "@/lib/api-handler";
import { requireSameOrigin, requireUser, rpc, rest } from "@/lib/supabase";

export async function GET() {
  return apiRoute(async () => {
    const { user, accessToken } = await requireUser();
    const rows = await rest<Array<Record<string, unknown>>>(`loc_friendships?select=id,requester_id,addressee_id,status,created_at,accepted_at&or=(requester_id.eq.${user.id},addressee_id.eq.${user.id})&order=created_at.desc`, accessToken);
    return rows;
  });
}
export async function POST(request: Request) {
  return apiRoute(async () => {
    requireSameOrigin(request);
    const { accessToken } = await requireUser();
    const body = await request.json() as { target?: unknown };
    if (!uuid(body.target)) throw new Error("invalid_friend");
    return rpc("loc_friend_request", accessToken, { target: body.target });
  }, 201);
}
