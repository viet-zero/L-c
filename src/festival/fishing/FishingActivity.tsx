"use client";
import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Progress } from "../progress";
import type { Moment } from "../scenes";
import { playSfx } from "../audio";
import AtlasSprite from "../AtlasSprite";
import { fishCatalog } from "./catalog";
import { initialFishingState, transitionFishing, type FishingEvent } from "./model";
import { commitFishCatch, type FishInventoryAdapter } from "./inventory-adapter";
import type { ServerActionResult } from "../useServerReward";

export default function FishingActivity({ update, share, sound, moment, travel, online, submitRewardEvent, restartRewardSession }: {
  update: Dispatch<SetStateAction<Progress>>; share: (text: string) => Promise<void>;
  sound: boolean; moment: (value: Moment) => void; travel: (id: string) => void;
  online?: boolean; submitRewardEvent?: (action: string) => Promise<ServerActionResult>; restartRewardSession?: () => Promise<void>;
}) {
  const [state, setState] = useState(initialFishingState);
  const live = useRef(state);
  const [choice, setChoice] = useState("");
  const [error, setError] = useState("");
  const selected = useRef(false);
  const session = useRef("");
  const committed = useRef(new Set<string>());
  const startY = useRef<number | null>(null);
  const serverWait = useRef(0);
  const rolling = useRef(false);
  function send(event: FishingEvent) {
    live.current = transitionFishing(live.current, event);
    setState(live.current);
  }
  useEffect(() => {
    const phase = state.phase;
    const delay = phase === "cast" ? 250 : phase === "wait" ? (online && serverWait.current ? serverWait.current + 250 : 900 + Math.random() * 1200) : phase === "bite" ? 3200 : null;
    if (delay === null) return;
    const timer = setTimeout(() => {
      if (phase === "cast") send({ type: "CAST_COMPLETE" });
      if (phase === "wait") { send({ type: "BITE" }); moment("bite"); playSfx("fish", sound); }
      if (phase === "bite") { send({ type: "MISS" }); moment("idle"); serverWait.current = 0; if (online) void restartRewardSession?.(); }
    }, delay);
    return () => clearTimeout(timer);
  }, [state.phase, sound, online]);
  const fish = fishCatalog.find(item => item.id === state.result?.id);
  const inventory: FishInventoryAdapter = {
    async addFish({ fishId, idempotencyKey }) {
      if (committed.current.has(idempotencyKey)) return "already-added";
      const item = fishCatalog.find(entry => entry.id === fishId)!;
      committed.current.add(idempotencyKey);
      // Keep the names used by existing v2 saves at this persistence boundary.
      update(p => ({ ...p, fish: { ...p.fish, [item.name]: (p.fish[item.name] ?? 0) + 1 } }));
      return "added";
    },
    async sendFish() { throw new Error("Gửi cá trực tuyến chưa được kết nối."); },
  };
  async function interact() {
    if (rolling.current) return;
    const current = live.current;
    if (current.phase === "bite") {
      if (online && submitRewardEvent) {
        rolling.current = true;
        const outcome = await submitRewardEvent("reel");
        rolling.current = false;
        if (!outcome.accepted) { setError("Phao đã trôi qua hoặc máy chủ chưa xác nhận lượt kéo. Hãy câu lại."); send({ type: "MISS" }); moment("idle"); serverWait.current = 0; await restartRewardSession?.(); return; }
      }
      const caught = fishCatalog[Math.floor(Math.random() * fishCatalog.length)];
      send({ type: "REEL" });
      send({ type: "CAUGHT", fish: { id: caught.id, itemId: caught.id, message: caught.description } });
      update(p => ({ ...p, fishBlessing: caught.description }));
      moment("caught"); playSfx("fish", sound);
    } else if (current.phase === "wait" || current.phase === "cast") {
      send({ type: "MISS" }); moment("idle"); serverWait.current = 0;
      if (online) await restartRewardSession?.();
    } else if (current.phase === "idle" || (current.phase === "result" && (!current.result || current.rewardCommitted))) {
      session.current ||= crypto.randomUUID();
      selected.current = false; setChoice(""); setError("");
      if (online && submitRewardEvent) {
        rolling.current = true;
        const outcome = await submitRewardEvent("cast");
        rolling.current = false;
        if (!outcome.accepted) { setError("Máy chủ chưa mở được lượt câu. Thử lại sau."); return; }
        serverWait.current = outcome.waitMs ?? 0;
      }
      send({ type: "CANCEL" }); send({ type: "CAST" }); moment("cast");
    }
  }
  async function collect(keep: boolean) {
    if (!fish || selected.current) return;
    selected.current = true;
    try {
      if (keep) await commitFishCatch(inventory, { activityId: `fishing:${session.current}`, attemptId: state.attemptId, fishId: fish.id });
      send({ type: "COMMIT_REWARD" });
      setChoice(keep ? "Đã đưa cá vào bộ sưu tập." : "Cá đã bơi về hồ.");
    } catch { selected.current = false; setError("Chưa lưu được cá. Hãy thử lại."); }
  }
  const label = state.phase === "idle" ? "Thả cần" : state.phase === "bite" ? "Cá cắn! Kéo cần"
    : state.phase === "cast" || state.phase === "wait" ? "Đang đợi cá · Kéo sớm sẽ hụt"
    : state.result ? "Câu thêm" : "Cá bơi mất · Thử lại";
  return <><div className="pond" data-mode={state.phase} onPointerDown={event => { startY.current = event.clientY; }}
    onPointerCancel={() => { startY.current = null; }} onPointerUp={event => {
      if (startY.current !== null && Math.abs(event.clientY - startY.current) > 25) interact();
      startY.current = null;
    }}><div className="pond-water" aria-hidden="true"><i /><i /><i /></div>
      {!fish && <div className="pond-swimmers" aria-hidden="true"><span /><span /><span /></div>}
      <div className="fishing-rod" aria-hidden="true"><i /><b className="fishing-line" /><b className="fishing-float" /></div>
      {fish ? <AtlasSprite atlas="fish" index={fish.atlasIndex} label={fish.name} size={120} /> : <span className="pond-star" aria-hidden="true">✦</span>}
    </div>
    <button className="primary" data-scene-action disabled={Boolean(state.result && !state.rewardCommitted)} onClick={interact}>{label}</button>
    <p className="subtle">Chạm nút hoặc vuốt trên hồ. Kéo cần khi phao báo cá cắn.</p>
    {fish && <div className="result" role="status"><h3>{fish.name}</h3><p>{fish.description}</p>
      {!choice ? <div className="action-row"><button className="outline" onClick={() => void collect(true)}>Đưa vào hồ cá</button>
        <button className="outline" onClick={() => void collect(false)}>Thả về hồ</button></div> : <p>{choice}</p>}
      {error && <p role="alert">{error}</p>}
      <button className="outline" onClick={() => void share(fish.description)}>Chia sẻ lời chúc</button>
      <button className="outline" onClick={() => travel("lantern")}>Mang lời cá đến Bến Hoa Đăng ↗</button>
    </div>}</>;
}
