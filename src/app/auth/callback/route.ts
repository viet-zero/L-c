import { appOrigin } from "@/lib/runtime-config";
import { NextResponse } from "next/server";
import { providerRequest, saveSession } from "@/lib/supabase";
type VerifyResult = { access_token?: string; refresh_token?: string; expires_in?: number };
export async function GET(request: Request) {
  const url = new URL(request.url);
  let origin: string;
  try { origin = appOrigin(request.url); } catch { return new Response("Ứng dụng chưa được cấu hình.", { status: 503, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } }); }
  const redirect = (path: string) => { const response = NextResponse.redirect(new URL(path, origin)); response.headers.set("Cache-Control", "no-store, private"); response.headers.set("Referrer-Policy", "no-referrer"); return response; };
  const hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  if (!hash || !["signup", "email", "recovery", "magiclink"].includes(type ?? "")) return redirect("/?auth=link-invalid");
  try {
    const session = await providerRequest<VerifyResult>("/auth/v1/verify", { method: "POST", body: JSON.stringify({ token_hash: hash, type }) });
    if (!session.access_token || !session.refresh_token) return redirect("/?auth=link-invalid");
    await saveSession({ ...session, access_token: session.access_token, refresh_token: session.refresh_token });
    return redirect(type === "recovery" ? "/?auth=recovery" : "/?auth=confirmed");
  } catch {
    return redirect("/?auth=link-invalid");
  }
}
