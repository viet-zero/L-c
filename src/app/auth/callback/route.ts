import { NextResponse } from "next/server";
import { providerRequest, saveSession } from "@/lib/supabase";
type VerifyResult = { access_token?: string; refresh_token?: string; expires_in?: number };
export async function GET(request: Request) {
  const url = new URL(request.url);
  const hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  if (!hash || !["signup", "email", "recovery", "magiclink"].includes(type ?? "")) return NextResponse.redirect(new URL("/?auth=link-invalid", url.origin));
  try {
    const session = await providerRequest<VerifyResult>("/auth/v1/verify", { method: "POST", body: JSON.stringify({ token_hash: hash, type }) });
    if (session.access_token && session.refresh_token) await saveSession({ ...session, access_token: session.access_token, refresh_token: session.refresh_token });
    return NextResponse.redirect(new URL(type === "recovery" ? "/?auth=recovery" : "/?auth=confirmed", url.origin));
  } catch {
    return NextResponse.redirect(new URL("/?auth=link-invalid", url.origin));
  }
}
