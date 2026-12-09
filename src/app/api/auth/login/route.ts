import { apiError, apiJson, parseJson, providerRequest, requireSameOrigin, saveSession, validEmail } from "@/lib/supabase";
type LoginResult = { access_token: string; refresh_token: string; expires_in?: number };
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ email?: unknown; password?: unknown }>(request);
    if (!validEmail(body.email) || typeof body.password !== "string" || body.password.length > 128) return apiJson({ error: { code: "INVALID_INPUT", message: "Email hoặc mật khẩu chưa hợp lệ.", requestId: crypto.randomUUID() } }, 400);
    const session = await providerRequest<LoginResult>("/auth/v1/token?grant_type=password", { method: "POST", body: JSON.stringify({ email: body.email, password: body.password }) });
    await saveSession(session);
    return apiJson({ signedIn: true });
  } catch (error) { return apiError(error); }
}
