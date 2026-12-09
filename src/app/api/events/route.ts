import { springFestival } from "../../../festival/festival-games/config";
import { festivalEligibility } from "../../../festival/festival-games/events";

export const dynamic = "force-dynamic";
export function GET() {
  const serverNow = new Date().toISOString();
  return Response.json({ config: springFestival, serverNow, status: festivalEligibility(springFestival, serverNow) },
    { headers: { "Cache-Control": "no-store" } });
}
