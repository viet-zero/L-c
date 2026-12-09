import { apiError, apiJson, parseJson, providerRequest, requireSameOrigin, supabaseConfig, validEmail } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const { email } = await parseJson<{ email?: unknown }>(request);
    if (!validEmail(email)) return apiJson({ error: { code: "INVALID_INPUT", message: "Email chưa hợp lệ.", requestId: crypto.randomUUID() } }, 400);
    const { url } = supabaseConfig();
    const redirect = encodeURIComponent(new URL("/auth/callback?type=recovery", request.url).toString());
    await providerRequest(`/auth/v1/recover?redirect_to=${redirect}`, { method: "POST", body: JSON.stringify({ email }) });
    return apiJson({ sent: true });
  } catch (error) { return apiError(error); }
}
