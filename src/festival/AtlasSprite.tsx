import type { CSSProperties } from "react";

export const atlasGrids = { fish: [5, 3], npc: [4, 2], props: [4, 4], items: [6, 5] } as const;
export default function AtlasSprite({ atlas, index, label, size = 64 }: {
  atlas: keyof typeof atlasGrids; index: number; label: string; size?: number;
}) {
  const [columns, rows] = atlasGrids[atlas];
  const style: CSSProperties = {
    width: size, height: size,
    backgroundImage: `url(/assets/${atlas}-atlas.webp)`,
    backgroundSize: `${columns * 100}% ${rows * 100}%`,
    backgroundPosition: `${index % columns / (columns - 1) * 100}% ${Math.floor(index / columns) / (rows - 1) * 100}%`,
  };
  return <span className="atlas-sprite" {...(label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true as const })} style={style} />;
}
