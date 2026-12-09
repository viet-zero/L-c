import { useEffect, useState } from "react";
export const phases = {
  dawn: { label: "Sáng sớm", icon: "◒" },
  day: { label: "Ban ngày", icon: "☀" },
  sunset: { label: "Hoàng hôn", icon: "◐" },
  night: { label: "Đêm hội", icon: "☾" },
};
export type Phase = keyof typeof phases;
export type TimeSetting = Phase | "auto";
export function useSky(setting: TimeSetting): Phase {
  const [clock, setClock] = useState<Phase>("day");
  useEffect(() => {
    function read() {
      const date = new Date();
      const minute = date.getHours() * 60 + date.getMinutes();
      setClock(minute < 300 || minute >= 1110 ? "night" : minute < 600 ? "dawn" : minute < 960 ? "day" : "sunset");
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
