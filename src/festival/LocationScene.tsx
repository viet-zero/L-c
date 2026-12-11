"use client";
import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import Activity from "./Activity";
import { type Stop, stops } from "./content";
import { type Phase } from "./environment";
import { journey, journeyReward } from "./journey";
import type { Progress } from "./progress";
import { sceneFor, sceneSkinFor, type Moment } from "./scenes";
import AtlasSprite from "./AtlasSprite";

const sceneProp: Record<Stop["id"], { atlas: "items" | "fish"; index: number }> = {
  letters: { atlas: "items", index: 4 }, market: { atlas: "items", index: 0 },
  lion: { atlas: "items", index: 15 }, lantern: { atlas: "items", index: 6 },
  tree: { atlas: "items", index: 8 }, fishing: { atlas: "fish", index: 14 },
  fortune: { atlas: "items", index: 4 }, luck: { atlas: "items", index: 8 },
  incense: { atlas: "items", index: 23 }, bau: { atlas: "items", index: 14 },
  lim: { atlas: "items", index: 10 }, choi: { atlas: "items", index: 9 },
  pet: { atlas: "items", index: 29 }, treasure: { atlas: "items", index: 25 },
};

export default function LocationScene({ stop, progress, update, phase, sound, draft, share, back, visit, message, shareFallback, online, ownerId, claimDaily, onRewardBalance }: {
  stop: Stop; progress: Progress; update: Dispatch<SetStateAction<Progress>>; phase: Phase; sound: boolean;
  draft: string; share: (text: string) => Promise<void>; back: () => void; visit: (stop: Stop) => void;
  message: string; shareFallback: string; online?: boolean; ownerId?: string | null; claimDaily?: () => Promise<{claimed: boolean; balance: number}>; onRewardBalance?: (balance: number) => void;
}) {
  const config = sceneFor(stop.id);
  const [effect, setEffect] = useState<{ kind: Moment; count: number }>({ kind: "idle", count: 0 });
  const heading = useRef<HTMLHeadingElement>(null);
  const frame = useRef<HTMLElement>(null);
  const sceneAssets = sceneSkinFor(stop.id, phase).assets;
  const preferredArt = sceneAssets[0];
  const painting = useRef<HTMLImageElement>(null);
  const [sceneArt, setSceneArt] = useState(preferredArt);
  const [artStatus, setArtStatus] = useState("loading");
  const [sceneAssetIndex, setSceneAssetIndex] = useState(0);
  useEffect(() => {
    setSceneArt(preferredArt); setSceneAssetIndex(0);
    const image = painting.current;
    // A cached image can finish before this effect; keep its completed state on account remount.
    setArtStatus(image?.getAttribute("src") === preferredArt && image.complete && image.naturalWidth > 0 ? "ready" : "loading");
  }, [stop.id, preferredArt]);
  const nearby = (config.nearby ?? []).flatMap(id => stops.filter(item => item.id === id));
  const inJourney = journey.findIndex(item => item.id === stop.id);
  const complete = journey.every(item => item.done(progress));
  const next = inJourney >= 0 ? journey.slice(inJourney + 1).find(item => !item.done(progress)) ?? journey.find(item => !item.done(progress)) : undefined;
  const nextStop = stops.find(item => item.id === next?.id);
  const hasCurrentStamp = inJourney >= 0 && journey[inJourney].done(progress);
  const hotspot = stop.id === "fortune" ? "Chạm ống xăm"
    : stop.id === "luck" ? "Chạm cây tài lộc"
    : stop.id === "incense" && effect.kind !== "lit" ? "Chạm lư hương"
    : stop.id === "fishing" && effect.kind !== "caught" ? (effect.kind === "bite" ? "Kéo cần!" : effect.kind === "cast" ? "Kéo cần" : "Thả cần ở đây")
    : "";

  useEffect(() => {
    frame.current?.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  function travel(id: string) {
    const destination = stops.find(item => item.id === id);
    if (destination) visit(destination);
  }

  return <section className="location-scene" ref={frame} aria-labelledby="location-title" data-scene={stop.id}
    data-layout={config.layout} data-theme={config.theme} data-phase={phase}
    onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); back(); } }}>
    <header className="scene-bar">
      <button type="button" className="scene-return" onClick={back}><span aria-hidden="true">←</span> Về bản đồ</button>
      <span className="scene-brand">✿ &nbsp; LỘC</span>
      <span className="scene-location">{stop.name}</span>
    </header>
    <div className="scene-field">
      <div className="scene-landscape" data-moment={effect.kind}>
        <img ref={painting} className="scene-painting" data-art-error={artStatus === "error"} src={sceneArt} alt="" onLoad={() => setArtStatus("ready")} onError={() => {
          const next = sceneAssetIndex + 1;
          if (next < sceneAssets.length) { setSceneAssetIndex(next); setSceneArt(sceneAssets[next]); setArtStatus("loading"); }
          else setArtStatus("error");
        }} />
        {artStatus !== "ready" && <p className="scene-load-status" role="status">{artStatus === "loading" ? "Đang mở cảnh…" : "Chưa tải được tranh cảnh. Bạn vẫn có thể chơi bên dưới."}</p>}
        <div className="scene-color" />
        <div className="scene-artifact" aria-hidden="true">
          <AtlasSprite atlas={sceneProp[stop.id].atlas} index={sceneProp[stop.id].index} label="" size={62} />
        </div>
        <div className="scene-animation" key={effect.count} aria-hidden="true">
          {config.layout === "water" && <><i className="scene-ripple ripple-one" /><i className="scene-ripple ripple-two" /><i className="scene-ripple ripple-three" /><span className="scene-fish one" /><span className="scene-fish two" /></>}
          {stop.id === "fishing" && ["cast", "bite", "caught"].includes(effect.kind) && <i className="scene-float" />}
          {effect.kind === "draw" && <span className="scene-charm">✦</span>}
          {effect.kind === "shake" && <div className="scene-coins"><i>✦</i><i>◆</i><i>✦</i><i>◆</i></div>}
          {effect.kind === "lit" && <div className="scene-smoke"><i /><i /><i /></div>}
          {effect.kind === "wish" && <span className="scene-lotus">✿</span>}
          <div className="scene-sparks"><i /><i /><i /><i /></div>
        </div>
        <div className="scene-title">
          <p>{stop.name}</p>
          <h1 id="location-title" ref={heading} tabIndex={-1}>{stop.action}</h1>
        </div>
        {hotspot && <button className="scene-hotspot" type="button"
          onClick={() => frame.current?.querySelector<HTMLButtonElement>("[data-scene-action]")?.click()}>
          <span aria-hidden="true">✦</span> {hotspot}
        </button>}
      </div>
      <div className="scene-interaction">
        <p className="scene-instruction">{stop.notes}</p>
        {stop.npc && <blockquote className="npc"><AtlasSprite atlas="npc" index={stop.id === "letters" ? 0 : stop.id === "market" ? 1 : stop.id === "pet" ? 6 : 5} label={stop.npc} /><b>{stop.npc}</b><p>“{stop.greeting}”</p></blockquote>}
        <Activity online={online} ownerId={ownerId} claimDaily={claimDaily} onRewardBalance={onRewardBalance} stop={stop} state={progress} update={update} sound={sound} share={share}
          moment={kind => setEffect(current => ({ kind, count: current.count + 1 }))} travel={travel} draft={draft} />
        {stop.source && <a className="culture-source" href={stop.source} target="_blank" rel="noreferrer">Tìm hiểu phong tục ↗</a>}
        {shareFallback && <div className="share-fallback"><label className="field-label" htmlFor="scene-share-copy">Sao chép lời chúc bên dưới</label>
          <textarea id="scene-share-copy" readOnly value={shareFallback} onFocus={event => event.currentTarget.select()} /></div>}
        <div className="dialog-status" role="status">{message}</div>
        {inJourney >= 0 && complete && <div className="scene-route" role="status"><strong>✦ {journeyReward}</strong><p>Dấu đã được ghi trong túi bảo vật của Sổ du xuân.</p></div>}
        {hasCurrentStamp && nextStop && <div className="scene-route"><p>Điểm tiếp theo trong chuyến du xuân</p><button className="primary" onClick={() => visit(nextStop)}>{nextStop.name} ↗</button></div>}
      </div>
    </div>
    {nearby.length > 0 && <nav className="scene-nearby" aria-label="Điểm dừng lân cận">
      <span>Ghé tiếp</span>
      {nearby.map(item => <button key={item.id} onClick={() => visit(item)}><span aria-hidden="true">{item.icon}</span><b>{item.name}</b><i aria-hidden="true">↗</i></button>)}
    </nav>}
  </section>;
}

