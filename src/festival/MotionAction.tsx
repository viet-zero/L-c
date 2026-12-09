"use client";
import { useEffect, useRef, useState } from "react";

export default function MotionAction({ action, title }: { action: () => void; title: string }) {
  const [hint, setHint] = useState("");
  const cleanup = useRef<() => void>(() => {});
  const generation = useRef(0);
  const latest = useRef(action);
  latest.current = action;
  function stop() { generation.current++; cleanup.current(); cleanup.current = () => {}; }
  useEffect(() => () => { generation.current++; cleanup.current(); }, []);
  async function enable() {
    stop();
    const token = generation.current;
    try {
      const motion = window.DeviceMotionEvent as typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> };
      const orientation = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
      if (!window.isSecureContext || !motion) throw new Error("unavailable");
      const permissions = await Promise.all([
        motion.requestPermission?.() ?? "granted", orientation?.requestPermission?.() ?? "granted",
      ]);
      if (token !== generation.current) return;
      if (permissions.some(permission => permission !== "granted")) throw new Error("denied");
      let baseline: { beta: number; gamma: number } | undefined;
      const trigger = () => { stop(); setHint(""); latest.current(); };
      const onMotion = (event: DeviceMotionEvent) => {
        const a = event.acceleration;
        if (a && Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0) >= 2.5) trigger();
      };
      const onOrientation = (event: DeviceOrientationEvent) => {
        if (event.beta == null || event.gamma == null) return;
        const current = { beta: event.beta, gamma: event.gamma };
        if (baseline && Math.hypot(current.beta - baseline.beta, current.gamma - baseline.gamma) >= 12) trigger();
        else baseline ??= current;
      };
      const timeout = setTimeout(() => { stop(); setHint("Chưa nhận được chuyển động. Bạn có thể dùng nút chạm."); }, 8000);
      window.addEventListener("devicemotion", onMotion);
      window.addEventListener("deviceorientation", onOrientation);
      cleanup.current = () => {
        clearTimeout(timeout);
        window.removeEventListener("devicemotion", onMotion);
        window.removeEventListener("deviceorientation", onOrientation);
      };
      setHint("Nghiêng nhẹ hoặc lắc nhẹ trong 8 giây tới.");
    } catch {
      if (token === generation.current) setHint("Cảm biến chưa sẵn sàng. Bạn có thể dùng nút chạm.");
    }
  }
  return <><div className="action-row">
    <button className="primary" data-scene-action onClick={() => { stop(); setHint(""); action(); }}>{title}</button>
    <button className="outline" onClick={() => void enable()}>Dùng cảm biến lắc</button>
  </div>{hint && <p className="subtle" role="status">{hint}</p>}</>;
}
