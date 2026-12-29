import { cn } from "@/lib/utils";
import { shapes, type SpriteName } from "./sprites";

export interface PixelProps {
  name: SpriteName;
  className?: string;
  /** Draw a white cut edge around the art, as on a die-cut sticker. */
  sticker?: boolean;
  /** Swap palette colours, keyed by the original hex. */
  recolor?: Record<string, string>;
}

/** A piece from the pixel set. Always decoration, so always hidden. */
export function Pixel({ name, className, sticker, recolor }: PixelProps) {
  const { width, height, paths } = shapes[name];
  const pad = sticker ? 1 : 0;
  return (
    <svg
      aria-hidden
      viewBox={`${-pad} ${-pad} ${width + pad * 2} ${height + pad * 2}`}
      shapeRendering="crispEdges"
      className={cn("block", className)}
    >
      {sticker &&
        paths.map(({ fill, d }) => (
          <path key={fill} d={d} fill="#fff" stroke="#fff" strokeWidth={2} />
        ))}
      {paths.map(({ fill, d }) => (
        <path key={fill} d={d} fill={recolor?.[fill] ?? fill} />
      ))}
    </svg>
  );
}

/* One-colour interface icons on the same grid. "#" is ink. */
const ICONS = {
  chevron: ["##...", ".##..", "..##.", "...##", "..##.", ".##..", "##..."],
  arrow: ["....#...", "....##..", "#######.", "########", "#######.", "....##..", "....#..."],
  search: [".####...", "#....#..", "#....#..", "#....#..", "#....#..", ".####...", ".....##.", "......##"],
  menu: ["########", "........", "........", "########", "........", "........", "########"],
  close: ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "#.....#"],
  bolt: ["....##..", "...##...", "..##....", ".######.", "....##..", "...##...", "..##....", ".##....."],
  cloud: ["...###....", "..#...##..", ".#......#.", "#........#", "#........#", ".########."],
  terminal: ["##########", "#........#", "#.#......#", "#..#.....#", "#.#..##..#", "#........#", "##########"],
  drop: ["...##...", "...##...", "..#..#..", ".#....#.", "#......#", "#.#....#", ".#....#.", "..####.."],
  bar: ["##########", "#........#", "###....###", "..#....#..", "..######.."],
  link: [".###......", "#...#.....", "#..###....", "#.#.#.#...", ".###..#...", "..#..###..", "...#.#.#.#", "....###..#", ".....#...#", "......###."],
  sun: ["....#....", ".#.....#.", "...###...", "..#...#..", "#.#...#.#", "..#...#..", "...###...", ".#.....#.", "....#...."],
  moon: ["..###...", ".##.....", "##......", "##......", "##.....#", "###...##", ".######.", "..####.."],
  monitor: ["##########", "#........#", "#........#", "#........#", "#........#", "##########", "....##....", "..######.."],
  copy: ["######..", "#....#..", "#.######", "#.#....#", "###....#", "..#....#", "..######"],
  check: ["........", ".......#", "......##", "#....##.", "##..##..", ".####...", "..##...."],
  stack: ["...##...", ".##..##.", "#......#", ".##..##.", "#..##..#", ".##..##.", "...##..."],
} satisfies Record<string, string[]>;

export type IconName = keyof typeof ICONS;

export function PixelIcon({ name, className }: { name: IconName; className?: string }) {
  const rows = ICONS[name];
  const d = rows
    .flatMap((row, y) =>
      [...row.matchAll(/#+/g)].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`),
    )
    .join("");
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      fill="currentColor"
      className={cn("block h-3.5 w-auto shrink-0", className)}
    >
      <path d={d} />
    </svg>
  );
}
