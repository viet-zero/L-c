import { apiError, apiJson, mapRpcError, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const { accessToken } = await requireUser();
    const balance = await rpc<number>("loc_claim_envelope", accessToken);
    return apiJson({ claimed: true, balance: Number(balance) });
  } catch (error) { try { mapRpcError(error); } catch (mapped) { return apiError(mapped); } }
}
