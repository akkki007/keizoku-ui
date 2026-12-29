import { cn } from "@/lib/utils";

/** A 15 × 9 tile ground, the shared backdrop of the feature art. Each tile is
 *  [column, row, colour]; a fourth value of 1 turns it into a diamond. */
export type Tile = [x: number, y: number, fill: string, diamond?: 1];

export function Mosaic({ base, line, tiles, className }: { base: string; line: string; tiles: Tile[]; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 15 9"
      preserveAspectRatio="xMidYMid slice"
      className={cn("absolute inset-0 size-full", className)}
    >
      <rect width="15" height="9" fill={base} />
      {tiles.map(([x, y, fill, diamond]) =>
        diamond ? (
          <path key={`${x}-${y}`} d={`M${x + 0.5} ${y}l.5 .5l-.5 .5l-.5-.5z`} fill={fill} />
        ) : (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />
        ),
      )}
      <path
        d={[
          ...Array.from({ length: 14 }, (_, i) => `M${i + 1} 0v9`),
          ...Array.from({ length: 8 }, (_, i) => `M0 ${i + 1}h15`),
        ].join("")}
        stroke={line}
        strokeWidth="0.025"
      />
    </svg>
  );
}
