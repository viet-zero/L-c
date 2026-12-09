import { apiError, apiJson, parseJson, providerRequest, requireSameOrigin, requireUser } from "@/lib/supabase";
export async function PUT(request: Request) {
  try {
    requireSameOrigin(request);
    const { password } = await parseJson<{ password?: unknown }>(request);
    if (typeof password !== "string" || password.length < 8 || password.length > 128) return apiJson({ error: { code: "INVALID_INPUT", message: "Mật khẩu mới cần có ít nhất 8 ký tự.", requestId: crypto.randomUUID() } }, 400);
    const { accessToken } = await requireUser();
    await providerRequest("/auth/v1/user", { method: "PUT", body: JSON.stringify({ password }) }, accessToken);
    return apiJson({ changed: true });
  } catch (error) { return apiError(error); }
}
