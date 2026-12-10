import { providerAvailable } from "@/lib/runtime-config";
export const dynamic = "force-dynamic";
export function GET() {
  const configured = providerAvailable();
  return Response.json({ status: configured ? "configured-unverified" : "guest-only", service: "loc", environment: process.env.LOC_ENVIRONMENT ?? "development", requestId: crypto.randomUUID() }, { headers: { "Cache-Control": "no-store" } });
}
