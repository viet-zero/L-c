import { cookies } from "next/headers";
import { apiError, apiJson, clearSession, providerRequest, requireSameOrigin } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const access = (await cookies()).get("loc-access")?.value;
    if (access) {
      try { await providerRequest("/auth/v1/logout", { method: "POST" }, access); } catch { /* Local sign-out must still clear the browser session. */ }
    }
    await clearSession();
    return apiJson({ signedOut: true });
  } catch (error) { return apiError(error); }
}
