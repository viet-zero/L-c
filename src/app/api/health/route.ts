import { providerAvailable } from "@/lib/runtime-config";
import { probeProvider } from "@/lib/provider-health";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const configured = providerAvailable();
  const requested = new URL(request.url).searchParams.get("probe") === "provider";
  const provider = requested && configured ? await probeProvider() : undefined;
  return Response.json({
    status: provider?.anonymousChecksPassed ? "anonymous-checks-passed" : configured ? "configured-unverified" : "guest-only",
    service: "loc", environment: process.env.LOC_ENVIRONMENT ?? "development", requestId: crypto.randomUUID(),
    ...(provider ? { provider } : {}),
  }, { status: requested && (!configured || !provider?.anonymousChecksPassed) ? 503 : 200, headers: { "Cache-Control": "no-store" } });
}
