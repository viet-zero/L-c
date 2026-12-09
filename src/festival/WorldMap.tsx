"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import type { PointerEvent as MapPointer } from "react";
import { stops, type Stop } from "./content";
import MapActors, { walkerPosition, type Walk } from "./MapActors";
import { locationRegistry, nearestPath, pointDistance, walkRoute, type MapSkin, type Point } from "./world";
import { phases, type Phase, type TimeSetting } from "./environment";
import AtlasSprite from "./AtlasSprite";

const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const reset = { x: 0, y: 0, zoom: 1 };
const mapIcon: Record<Stop["id"], number> = {
  letters: 4, market: 0, lion: 15, lantern: 6, tree: 8, fishing: 18,
  fortune: 5, luck: 2, incense: 23, bau: 14, lim: 9, choi: 26, pet: 29, treasure: 25,
};

type Props = {
  onVisit: (stop: Stop) => void; visited: string[]; reduced: boolean; active: boolean;
  skin: MapSkin; phase: Phase; time: TimeSetting; setTime: (setting: TimeSetting) => void;
  suggested?: string;
};
export default function WorldMap({ onVisit, visited, reduced, active, skin, phase, time, setTime, suggested }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const moved = useRef(false);
  const pointerStart = useRef({ x: 0, y: 0 });
  const pendingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pending, setPending] = useState<Stop>();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [visible, setVisible] = useState(true);
  const [camera, setCamera] = useState(reset);
  const [mapImage, setMapImage] = useState(skin.image);
  const [imageStatus, setImageStatus] = useState<"loading" | "ready" | "fallback" | "error">("loading");
  const [waypoint, setWaypoint] = useState<Point>();
  const [walk, setWalk] = useState<Walk>(() => ({ route: [skin.paths[skin.start]], duration: 0, started: 0 }));

  useEffect(() => {
    const updateVisibility = () => setVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) return;
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
      setCamera(current => {
        const mapWidth = entry.contentRect.width <= 600
          ? entry.contentRect.width
          : Math.max(entry.contentRect.width, entry.contentRect.height * skin.ratio);
        const mapHeight = mapWidth / skin.ratio;
        return {
          x: clamp(current.x, -Math.max(0, (mapWidth * current.zoom - entry.contentRect.width) / 2), Math.max(0, (mapWidth * current.zoom - entry.contentRect.width) / 2)),
          y: clamp(current.y, -Math.max(0, (mapHeight * current.zoom - entry.contentRect.height) / 2), Math.max(0, (mapHeight * current.zoom - entry.contentRect.height) / 2)),
          zoom: current.zoom,
        };
      });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [skin.ratio]);
  useEffect(() => {
    let cancelled = false;
    const fallback = skin.image === "/assets/lang-xuan.webp" ? "/assets/lang-xuan-island.webp" : "/assets/lang-xuan.webp";
    const image = new Image();
    setImageStatus("loading");
    setMapImage(skin.image);
    image.onload = () => { if (!cancelled) setImageStatus(image.src.endsWith(fallback) ? "fallback" : "ready"); };
    image.onerror = () => {
      if (cancelled) return;
      if (image.src.endsWith(skin.image)) { setMapImage(fallback); image.src = fallback; }
      else setImageStatus("error");
    };
    image.src = skin.image;
    return () => { cancelled = true; image.onload = null; image.onerror = null; };
  }, [skin.image]);
  useEffect(() => () => { if (pendingTimer.current) clearTimeout(pendingTimer.current); }, []);
  useEffect(() => {
    if (active || !pendingTimer.current) return;
    clearTimeout(pendingTimer.current);
    pendingTimer.current = null;
    setPending(undefined);
  }, [active]);

  const width = size.width <= 600 ? size.width : Math.max(size.width, size.height * skin.ratio);
  const height = width / skin.ratio;
  function bound(x: number, y: number, zoom: number) {
    const maxX = Math.max(0, (width * zoom - size.width) / 2);
    const maxY = Math.max(0, (height * zoom - size.height) / 2);
    return { x: clamp(x, -maxX, maxX), y: clamp(y, -maxY, maxY), zoom };
  }
  function zoomBy(amount: number) {
    setCamera(current => bound(current.x, current.y, clamp(current.zoom + amount, 1, 2.25)));
  }
  function travel(point: Point, stop?: Stop) {
    if (pendingTimer.current) clearTimeout(pendingTimer.current);
    pendingTimer.current = null;
    const started = performance.now();
    const route = walkRoute(skin, walkerPosition(walk, started), point);
    const distance = route.slice(1).reduce((sum, p, i) => sum + pointDistance(route[i], p), 0);
    const duration = reduced || distance < 0.8 ? 0 : clamp(distance * 27, 250, stop ? 1480 : 1900);
    setWalk({ route, duration, started });
    setWaypoint(stop ? undefined : point);
    setPending(undefined);
    if (!stop) return;
    if (!duration || pending?.id === stop.id) { onVisit(stop); return; }
    setPending(stop);
    pendingTimer.current = setTimeout(() => {
      pendingTimer.current = null;
      setPending(undefined);
      onVisit(stop);
    }, duration);
  }
  function down(event: MapPointer<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button") || event.button > 0) return;
    if (pointers.current.size === 0) {
      moved.current = false;
      pointerStart.current = { x: event.clientX, y: event.clientY };
    } else moved.current = true;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: MapPointer<HTMLDivElement>) {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const next = { x: event.clientX, y: event.clientY };
    const other = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)?.[1];
    pointers.current.set(event.pointerId, next);
    if (distance(pointerStart.current, next) > 7) moved.current = true;
    if (!moved.current) return;
    if (other) {
      const before = distance(previous, other);
      if (before > 10) setCamera(current => bound(current.x, current.y, clamp(current.zoom * distance(next, other) / before, 1, 2.25)));
    } else setCamera(current => bound(current.x + next.x - previous.x, current.y + next.y - previous.y, current.zoom));
  }
  function up(event: MapPointer<HTMLDivElement>) {
    if (!pointers.current.delete(event.pointerId) || moved.current) return;
    const rect = layer.current?.getBoundingClientRect();
    if (!rect) return;
    const target = { x: (event.clientX - rect.left) / rect.width * 100, y: (event.clientY - rect.top) / rect.height * 100 };
    travel(skin.paths[nearestPath(skin, target)]);
  }

  return <div className="world-frame" data-phase={phase} data-active={active} data-visible={visible}>
    <div className="map-window" ref={viewport} tabIndex={0} aria-label="Bản đồ làng xuân. Chạm đường làng để đi dạo hoặc chọn một điểm đến."
      onPointerDown={down} onPointerMove={move} onPointerUp={up}
      onPointerCancel={event => pointers.current.delete(event.pointerId)}
      onKeyDown={event => {
        if (event.target !== event.currentTarget) return;
        const directions: Record<string, Point> = { ArrowUp: { x: 0, y: -9 }, ArrowDown: { x: 0, y: 9 }, ArrowLeft: { x: -9, y: 0 }, ArrowRight: { x: 9, y: 0 } };
        const step = directions[event.key];
        if (!step) return;
        event.preventDefault();
        const current = walk.route[walk.route.length - 1];
        travel(skin.paths[nearestPath(skin, { x: current.x + step.x, y: current.y + step.y })]);
      }}>
      <div className="map-layer" ref={layer} style={{
        width: width || "100%", height: height || "100%",
        transform: `translate(calc(-50% + ${camera.x}px), calc(-50% + ${camera.y}px)) scale(${camera.zoom})`,
      }}>
        <div className="map-stage" data-image-status={imageStatus}>
          <div className="map-painting" style={{ backgroundImage: `url(${mapImage})` }} />
          {waypoint && <span className="map-waypoint" key={`${walk.started}`} style={{ left: `${waypoint.x}%`, top: `${waypoint.y}%` }} />}
          {active && visible && !reduced && <MapActors skin={skin} walk={walk} reduced={reduced} active />}
        </div>
        <div className="map-atmosphere" aria-hidden="true">
          {skin.lanterns.map((p, i) => <i className="map-lamp" key={i} style={{ left: `${p.x}%`, top: `${p.y}%` }} />)}
          {skin.water.map((p, i) => <Fragment key={i}>
            <i className="map-water" style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${-i * 0.7}s` }} />
            <span className="map-fish" style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${-i * 2.3}s` }}>
              <AtlasSprite atlas="fish" index={i} label="" size={25} />
            </span>
          </Fragment>)}
          {[12, 36, 69, 88].map((x, i) => <i className="map-cloud" key={x} style={{ left: `${x}%`, top: `${9 + (i % 2) * 7}%`, animationDelay: `${-i * 8}s` }} />)}
          {Array.from({ length: 8 }, (_, i) => <i className="map-petal" key={i} style={{ left: `${17 + i * 9}%`, animationDelay: `${-i * 1.05}s` }} />)}
          <div className="map-mist" />
        </div>
        {skin.hotspots.map(hotspot => {
          const location = skin.places.find(item => item.id === hotspot.locationId);
          const registry = locationRegistry.find(item => item.id === hotspot.locationId && item.enabled);
          const stop = stops.find(item => item.id === registry?.id);
          if (!location || !stop) return null;
          return <button type="button" className="map-pin" key={stop.id}
            data-visited={visited.includes(stop.id)} data-label={location.label ?? stop.name}
            data-next={stop.id === suggested} data-pending={pending?.id === stop.id}
            style={{ left: `${(hotspot.x + hotspot.w / 2) * 100}%`, top: `${(hotspot.y + hotspot.h / 2) * 100}%` }}
            aria-label={`${stop.name} · ${stop.action}`} title={stop.name}
            onClick={() => { if (pendingTimer.current) clearTimeout(pendingTimer.current); pendingTimer.current = null; setPending(undefined); onVisit(stop); }}>
            <AtlasSprite atlas="items" index={mapIcon[stop.id]} label="" size={27} /><span className="pin-name">{location.label ?? stop.name}</span>
          </button>;
        })}
      </div>
    </div>
    {imageStatus !== "ready" && <div className="map-image-status" role={imageStatus === "error" ? "alert" : "status"}>
      {imageStatus === "loading" ? "Đang tải tranh bản đồ…" : imageStatus === "fallback" ? "Đang dùng tranh bản đồ dự phòng." : "Chưa tải được tranh bản đồ. Các điểm đến vẫn dùng được."}
    </div>}
    <span className="map-tag"><i /> {skin.name}</span>
    <label className="time-switch"><span aria-hidden="true">{phases[phase].icon}</span>
      <select value={time} aria-label="Thời điểm trong làng" onChange={event => setTime(event.target.value as TimeSetting)}>
        <option value="auto">Theo giờ máy · {phases[phase].label}</option>
        {Object.entries(phases).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
      </select>
    </label>
    <div className="map-controls" aria-label="Điều khiển góc nhìn">
      <button type="button" onClick={() => zoomBy(0.25)} disabled={camera.zoom >= 2.25} aria-label="Phóng to">+</button>
      <button type="button" onClick={() => zoomBy(-0.25)} disabled={camera.zoom <= 1} aria-label="Thu nhỏ">−</button>
      <button type="button" onClick={() => setCamera(reset)} aria-label="Đưa bản đồ về giữa">⌖</button>
    </div>
    <div className="map-guide" role="status"><span aria-hidden="true">✥</span> {pending ? `Đang tới ${pending.name}…` : "Chạm đường để đi · Kéo để ngắm làng"}</div>
  </div>;
}
