import { checkConfig } from "./check-config.mjs";
// This repository currently authorizes staging only, including on the Vercel project named loc-staging.
if (process.env.VERCEL_ENV === "production" || process.env.LOC_ENVIRONMENT !== "staging") {
  console.error("Deployment blocked: use a staging Preview deployment. Production is not approved."); process.exitCode = 1;
} else {
  const report = checkConfig();
  if (!report.ok) { console.error(JSON.stringify(report)); process.exitCode = 1; }
}
