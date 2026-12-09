export type FestivalConfig = {
  id: string;
  start: string;
  end: string;
  timezone: string;
  banner: string;
  decorations: readonly string[];
  activities: readonly string[];
};

export type FestivalEligibility = "upcoming" | "active" | "ended";

/** start/end are ISO timestamps; callers must pass a server-provided clock value. */
export function festivalEligibility(config: FestivalConfig, serverNow: string): FestivalEligibility {
  const start = Date.parse(config.start);
  const end = Date.parse(config.end);
  const now = Date.parse(serverNow);
  if (![start, end, now].every(Number.isFinite) || start >= end) {
    throw new RangeError("Festival times must be valid ISO timestamps with start before end.");
  }
  try {
    new Intl.DateTimeFormat("en", { timeZone: config.timezone });
  } catch {
    throw new RangeError("Festival timezone must be a valid IANA timezone.");
  }
  if (now < start) return "upcoming";
  if (now >= end) return "ended";
  return "active";
}
