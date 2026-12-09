import { apiError, apiJson, mapRpcError, requireSameOrigin, requireUser, rpc } from "@/lib/supabase";
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const { accessToken } = await requireUser();
    const result = await rpc<Array<{ claimed: boolean; balance: number }>>("loc_claim_envelope_result", accessToken);
    return apiJson({ claimed: Boolean(result[0]?.claimed), balance: Number(result[0]?.balance) });
  } catch (error) { try { mapRpcError(error); } catch (mapped) { return apiError(mapped); } }
}
