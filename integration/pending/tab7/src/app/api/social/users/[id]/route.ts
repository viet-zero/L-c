import { apiRoute, uuid } from "@/lib/api-handler";
import { requireUser, rpc } from "@/lib/supabase";

type Context = { params: Promise<{ id: string }> };
export async function GET(_request: Request, context: Context) {
  return apiRoute(async () => {
    const { accessToken } = await requireUser();
    const { id } = await context.params;
    if (!uuid(id)) throw new Error("invalid_profile");
    return rpc("loc_profile_lookup", accessToken, { target: id });
  });
}
