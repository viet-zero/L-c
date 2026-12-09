"use client";
import { useEffect, useRef } from "react";
import type PhaserType from "phaser";
import { alongPath, pointDistance, type MapSkin, type Point } from "./world";

export type Walk = { route: Point[]; started: number; duration: number };
export function walkerPosition(walk: Walk, now: number) {
  const fraction = walk.duration ? Math.min(1, Math.max(0, (now - walk.started) / walk.duration)) : 1;
  return alongPath(walk.route, fraction);
}

const worldSize = 1200;

export default function MapActors({ skin, walk, reduced, active }: {
  skin: MapSkin; walk: Walk; reduced: boolean; active: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const gameRef = useRef<PhaserType.Game | undefined>(undefined);
  const live = useRef({ walk, reduced, active });
  useEffect(() => {
    live.current = { walk, reduced, active };
    if (active) gameRef.current?.resume();
    else gameRef.current?.pause();
  }, [walk, reduced, active]);

  useEffect(() => {
    let disposed = false;
    let game: PhaserType.Game | undefined;
    const height = worldSize / skin.ratio;
    const pixels = (point: Point) => ({ x: point.x / 100 * worldSize, y: point.y / 100 * height });

    void import("phaser").then(({ default: Phaser }) => {
      if (disposed || !host.current) return;
      let avatar: PhaserType.GameObjects.Container;
      const cast: { actor: PhaserType.GameObjects.Container; route: Point[] }[] = [];

      function character(scene: PhaserType.Scene, sprite: string, player = false) {
        const frame = ({ player: 0, vendor: 1, scholar: 4, goat: 6 } as const)[sprite as "player" | "vendor" | "scholar" | "goat"];
        const image = scene.add.image(0, 2, "npc-atlas", frame).setOrigin(0.5, 1);
        if (!scene.textures.exists("npc-atlas")) image.setVisible(false);
        const height = sprite === "goat" ? 28 : player ? 44 : 38;
        const width = image.width / image.height * height;
        if (image.visible) image.setDisplaySize(width, height);
        const shadow = scene.add.ellipse(0, 2, player ? 25 : 18, 9, 0x1a211c, 0.36);
        const fallback = scene.add.ellipse(0, -9, 14, 23, 0xa13944).setVisible(!image.visible);
        const actor = scene.add.container(0, 0, [shadow, fallback, image]);
        if (player) {
          const marker = scene.add.triangle(0, -height - 4, 0, 0, 12, 0, 6, 8, 0xffe9a5);
          actor.add(marker);
        }
        return actor;
      }

      function place(actor: PhaserType.GameObjects.Container, point: Point, direction: number, bob: number) {
        const position = pixels(point);
        actor.setPosition(position.x, position.y).setDepth(position.y);
        const image = actor.getAt(2) as PhaserType.GameObjects.Image;
        if (Math.abs(direction) > 0.002) image.setFlipX(direction < 0);
        image.y = 2 + bob;
      }

      const scene = {
        preload(this: PhaserType.Scene) {
          this.load.image("painting", skin.image);
          this.load.spritesheet("npc-atlas", "/assets/npc-atlas.webp", { frameWidth: 384, frameHeight: 384 });
        },
        create(this: PhaserType.Scene) {
          const image = this.textures.get("painting").getSourceImage();
          if (this.textures.exists("painting")) {
            skin.occlusion.forEach(({ outline, base }, index) => {
              const corners = outline.map(pixels);
              const minX = Math.floor(Math.min(...corners.map(point => point.x)));
              const minY = Math.floor(Math.min(...corners.map(point => point.y)));
              const width = Math.ceil(Math.max(...corners.map(point => point.x))) - minX;
              const cropHeight = Math.ceil(Math.max(...corners.map(point => point.y))) - minY;
              const key = `foreground-${index}`;
              const texture = this.textures.createCanvas(key, width, cropHeight);
              if (!texture) return;
              const ctx = texture.context;
              ctx.beginPath();
              corners.forEach(({ x, y }, i) => i ? ctx.lineTo(x - minX, y - minY) : ctx.moveTo(x - minX, y - minY));
              ctx.closePath();
              ctx.clip();
              ctx.drawImage(image as CanvasImageSource, -minX, -minY, worldSize, height);
              texture.refresh();
              this.add.image(minX, minY, key).setOrigin(0).setDepth(base / 100 * height);
            });
          }
          avatar = character(this, "player", true);
          for (const { sprite, route } of skin.actors) {
            const stops = route.map(index => skin.paths[index]);
            cast.push({ actor: character(this, sprite), route: [...stops, ...stops.slice(0, -1).reverse()] });
          }
        },
        update(time: number) {
          const { walk, reduced, active } = live.current;
          if (!active) return;
          const now = performance.now();
          const player = walkerPosition(walk, now);
          const next = walkerPosition(walk, now + 30);
          const moving = !reduced && pointDistance(player, next) > 0.015;
          place(avatar, player, next.x - player.x, moving ? -Math.abs(Math.sin(now / 58)) * 4 : 0);
          cast.forEach(({ actor, route }, index) => {
            const moveTime = 9500 + index * 2500;
            const phase = reduced ? 0 : ((time + index * 1100) % (moveTime + 2300)) / moveTime;
            const position = alongPath(route, Math.min(1, phase));
            const ahead = alongPath(route, Math.min(1, phase + 0.01));
            place(actor, position, ahead.x - position.x, phase >= 1 || reduced ? 0 : -Math.abs(Math.sin(time / 94 + index)) * 2.3);
          });
        },
      };
      game = new Phaser.Game({
        type: Phaser.AUTO, parent: host.current, width: worldSize, height,
        transparent: true, scene, fps: { target: 30, limit: 30 },
        audio: { noAudio: true }, input: { mouse: false, touch: false, keyboard: false },
        banner: false,
      });
      gameRef.current = game;
      if (!live.current.active) game.pause();
    }).catch(() => {});
    return () => {
      disposed = true;
      if (gameRef.current === game) gameRef.current = undefined;
      game?.destroy(true);
    };
  }, [skin]);

  return <div className="map-actors" ref={host} aria-hidden="true" />;
}
