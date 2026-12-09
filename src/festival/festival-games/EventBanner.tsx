"use client";
import { useEffect, useState } from "react";
import { springFestival } from "./config";
import { festivalEligibility, type FestivalEligibility } from "./events";

export default function EventBanner() {
  const [status, setStatus] = useState<FestivalEligibility | "offline" | "loading">("loading");
  useEffect(() => {
    let disposed = false;
    let controller: AbortController | undefined;
    async function refresh() {
      controller?.abort();
      controller = new AbortController();
      try {
        const response = await fetch("/api/events", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("unavailable");
        const data = await response.json();
        const eligibility = festivalEligibility(data.config, data.serverNow);
        if (!disposed) setStatus(eligibility);
      } catch { if (!disposed) setStatus("offline"); }
    }
    void refresh();
    const onResume = () => { if (document.visibilityState === "visible") void refresh(); };
    const timer = setInterval(() => void refresh(), 60000);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    document.addEventListener("visibilitychange", onResume);
    return () => {
      disposed = true; controller?.abort(); clearInterval(timer);
      window.removeEventListener("online", refresh); window.removeEventListener("offline", refresh);
      document.removeEventListener("visibilitychange", onResume);
    };
  }, []);
  return <div className="event-showcase" data-event-status={status}>
    <p className="event-banner">{springFestival.banner} · {({ upcoming: "Sắp diễn ra", active: "Đang diễn ra", ended: "Đã kết thúc",
      offline: "Chơi khách tại máy · chưa cập nhật lịch trực tuyến", loading: "Đang cập nhật lịch" })[status]}</p>
    {status === "active" && <div className="event-celebration" aria-hidden="true">
      <span className="event-lantern">ĐÈN LỒNG</span><span className="event-lion">✿ MÚA LÂN ✿</span>
      <span className="event-firework firework-one">✦</span><span className="event-firework firework-two">✦</span>
      <span className="event-firework firework-three">✦</span>
    </div>}
  </div>;
}
