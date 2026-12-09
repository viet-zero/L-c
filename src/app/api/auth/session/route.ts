import { apiError, apiJson, ApiFault, requireUser, rest, rpc } from "@/lib/supabase";
export async function GET() {
  try {
    const { user, accessToken } = await requireUser();
    const rows = await rest<Array<{ public_id: string; display_name: string; avatar_id: string }>>(
      `loc_profiles?select=public_id,display_name,avatar_id&id=eq.${encodeURIComponent(user.id)}&limit=1`, accessToken,
    );
    const profile = rows[0];
    if (!profile) throw new ApiFault("UNAVAILABLE", "Hồ sơ chưa sẵn sàng. Hãy thử lại sau.", 503);
    const wallet = await rpc<{ balance: number }>("loc_open_wallet", accessToken);
    return apiJson({ status: "authenticated", onlineAvailable: true, profile: { id: profile.public_id, publicId: profile.public_id, displayName: profile.display_name, avatarId: profile.avatar_id }, wallet: { balance: Number(wallet.balance) } });
  } catch (error) {
    if (error instanceof ApiFault && error.code === "AUTH_REQUIRED") return apiJson({ status: "guest", onlineAvailable: Boolean(process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL) && Boolean(process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) });
    return apiError(error);
  }
}
