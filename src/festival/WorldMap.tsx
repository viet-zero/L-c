"use client";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as MapPointer } from "react";
import { stops, type Stop } from "./content";
import MapActors, { walkerPosition, type Walk } from "./MapActors";
import { nearestPath, pointDistance, walkRoute, type MapSkin, type Point } from "./world";
import { phases, type Phase, type TimeSetting } from "./environment";

const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const reset = { x: 0, y: 0, zoom: 1 };
const secondary = ["fortune", "luck", "incense"];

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
  const [camera, setCamera] = useState(reset);
  const [waypoint, setWaypoint] = useState<Point>();
  const [walk, setWalk] = useState<Walk>(() => ({ route: [skin.paths[skin.start]], duration: 0, started: 0 }));

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) return;
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
      setCamera(reset);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => { if (pendingTimer.current) clearTimeout(pendingTimer.current); }, []);
  useEffect(() => {
    if (active || !pendingTimer.current) return;
    clearTimeout(pendingTimer.current);
    pendingTimer.current = null;
    setPending(undefined);
  }, [active]);

  const width = Math.max(size.width, size.height * skin.ratio);
  const height = width / skin.ratio;
  function bound(x: number, y: number, zoom: number) {
    const maxX = Math.max(0, (width * zoom - size.width) / 2);
    const maxY = Math.max(0, (height * zoom - size.height) / 2);
    return { x: clamp(x, -maxX, maxX), y: clamp(y, -maxY, maxY), zoom };
  }
  function zoomBy(amount: number) {
    setCamera(current => bound(current.x, current.y, clamp(current.zoom + amount, 1, 2.25)));
  }
  function pinX(point: Point, margin: number) {
    if (!width || size.width > 760 || camera.zoom !== 1 || camera.x !== 0) return point.x;
    const limit = ((width - size.width) / 2 + margin) / width * 100;
    return clamp(point.x, limit, 100 - limit);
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

  return <div className="world-frame" data-phase={phase} data-active={active}>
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
        <div className="map-stage">
          <div className="map-painting" style={{ backgroundImage: `url(${skin.image})` }} />
          {waypoint && <span className="map-waypoint" key={`${walk.started}`} style={{ left: `${waypoint.x}%`, top: `${waypoint.y}%` }} />}
          <MapActors skin={skin} walk={walk} reduced={reduced} active={active} />
        </div>
        <div className="map-atmosphere" aria-hidden="true">
          {skin.lanterns.map((p, i) => <i className="map-lamp" key={i} style={{ left: `${p.x}%`, top: `${p.y}%` }} />)}
          {skin.water.map((p, i) => <i className="map-water" key={i} style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${-i * 0.7}s` }} />)}
          {Array.from({ length: 8 }, (_, i) => <i className="map-petal" key={i} style={{ left: `${17 + i * 9}%`, animationDelay: `${-i * 1.05}s` }} />)}
          <div className="map-mist" />
        </div>
        {skin.places.map(location => {
          const stop = stops.find(item => item.id === location.id);
          if (!stop) return null;
          const small = secondary.includes(stop.id);
          return <button type="button" className="map-pin" key={stop.id}
            data-visited={visited.includes(stop.id)} data-secondary={small}
            data-next={stop.id === suggested} data-pending={pending?.id === stop.id}
            style={{ left: `${pinX(location.pin, small ? 22 : 66)}%`, top: `${location.pin.y}%`, "--counter-scale": 1 / camera.zoom } as CSSProperties}
            aria-label={`${stop.name} · ${stop.action}`} title={stop.name}
            onClick={() => travel(location.approach, stop)}>
            <span className="pin-emblem" aria-hidden="true">{stop.icon}</span><span className="pin-name">{location.label ?? stop.name}</span>
          </button>;
        })}
      </div>
    </div>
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
