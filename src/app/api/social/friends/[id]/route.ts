import { apiRoute } from "@/lib/api-handler";
import { requireSameOrigin, requireUser, rpc } from "@/lib/supabase";

type Context = { params: Promise<{ id: string }> };
function getId(value: string) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("invalid_friend");
  return id;
}
export async function PATCH(request: Request, context: Context) {
  return apiRoute(async () => {
    requireSameOrigin(request);
    const { accessToken } = await requireUser();
    await rpc("loc_friend_accept", accessToken, { friendship_id: getId((await context.params).id) });
    return { accepted: true };
  });
}
export async function DELETE(request: Request, context: Context) {
  return apiRoute(async () => {
    requireSameOrigin(request);
    const { accessToken } = await requireUser();
    await rpc("loc_friend_remove", accessToken, { friendship_id: getId((await context.params).id) });
    return { removed: true };
  });
}
