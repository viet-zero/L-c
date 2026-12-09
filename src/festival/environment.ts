import { useEffect, useState } from "react";
export const phases = {
  dawn: { label: "Buổi sáng", icon: "◒" },
  day: { label: "Buổi trưa", icon: "☀" },
  sunset: { label: "Hoàng hôn", icon: "◐" },
  night: { label: "Đêm hội", icon: "☾" },
};
export type Phase = keyof typeof phases;
export type TimeSetting = Phase | "auto";
export function phaseAt(minute: number): "morning" | "day" | "sunset" | "night" {
  return minute < 300 || minute >= 1110 ? "night" : minute < 600 ? "morning" : minute < 960 ? "day" : "sunset";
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

/** Local-clock phase boundaries used only for presentation, never rewards. */
export function skyAt(date: Date): Phase {
  const minute = date.getHours() * 60 + date.getMinutes();
  return minute < 300 || minute >= 1110 ? "night" : minute < 600 ? "dawn" : minute < 960 ? "day" : "sunset";
}
