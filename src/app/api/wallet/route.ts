import { apiError, apiJson, requireUser, rpc } from "@/lib/supabase";
export async function GET() {
  try {
    const { accessToken } = await requireUser();
    const wallet = await rpc<{ balance: number }>("loc_open_wallet", accessToken);
    return apiJson({ balance: Number(wallet.balance) });
  } catch (error) { return apiError(error); }
}
