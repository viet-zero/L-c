import { appOrigin } from "@/lib/runtime-config";
import { apiError, apiJson, parseJson, providerRequest, requireSameOrigin, saveSession, supabaseConfig, validEmail } from "@/lib/supabase";

type SignupResult = { access_token?: string; refresh_token?: string; expires_in?: number };
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ email?: unknown; password?: unknown; displayName?: unknown }>(request);
    const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
    if (!validEmail(body.email) || typeof body.password !== "string" || body.password.length < 8 || body.password.length > 128 || displayName.length < 2 || displayName.length > 32) {
      return apiJson({ error: { code: "INVALID_INPUT", message: "Kiểm tra email, mật khẩu (ít nhất 8 ký tự) và tên hiển thị (2–32 ký tự).", requestId: crypto.randomUUID() } }, 400);
    }
    supabaseConfig();
    const redirect = encodeURIComponent(new URL("/auth/callback", appOrigin(request.url)).toString());
    const session = await providerRequest<SignupResult>(`/auth/v1/signup?redirect_to=${redirect}`, { method: "POST", body: JSON.stringify({ email: body.email, password: body.password, data: { display_name: displayName } }) });
    if (session.access_token && session.refresh_token) await saveSession({ ...session, access_token: session.access_token, refresh_token: session.refresh_token });
    return apiJson({ created: true, needsEmailConfirmation: !session.access_token });
  } catch (error) { return apiError(error); }
}
