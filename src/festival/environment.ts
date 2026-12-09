import { useEffect, useState } from "react";
import type { EnvironmentPhase } from "../contracts/loc";

export const phases = {
  dawn: { label: "Sáng sớm", icon: "◒" },
  day: { label: "Ban ngày", icon: "☀" },
  sunset: { label: "Hoàng hôn", icon: "◐" },
  night: { label: "Đêm hội", icon: "☾" },
};
export type Phase = keyof typeof phases;
export type TimeSetting = Phase | "auto";
export function phaseAt(minute: number): EnvironmentPhase {
  if (minute < 300 || minute >= 1110) return "night";
  if (minute < 600) return "morning";
  return minute < 960 ? "day" : "sunset";
}
export function useSky(setting: TimeSetting): Phase {
  const [clock, setClock] = useState<Phase>("day");
  useEffect(() => {
    function read() {
      const date = new Date();
      const minute = date.getHours() * 60 + date.getMinutes();
      const phase = phaseAt(minute);
      setClock(phase === "morning" ? "dawn" : phase);
    }
    read();
    const timer = setInterval(read, 30000);
    document.addEventListener("visibilitychange", read);
    window.addEventListener("focus", read);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", read);
      window.removeEventListener("focus", read);
    };
  }, []);
  return setting === "auto" ? clock : setting;
}
