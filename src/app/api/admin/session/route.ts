import { apiError, apiJson, ApiFault, requireUser, rpc } from "@/lib/supabase";

export async function GET() {
  try {
    const { accessToken } = await requireUser();
    const isAdmin = await rpc<boolean>("loc_is_admin", accessToken);
    return apiJson({ isAdmin: Boolean(isAdmin) });
  } catch (error) {
    if (error instanceof ApiFault && error.code === "AUTH_REQUIRED") return apiJson({ isAdmin: false });
    return apiError(error);
  }
}
