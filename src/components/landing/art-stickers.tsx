"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import { Mosaic, type Tile } from "./mosaic";
import { Pixel } from "./pixel";
import type { SpriteName } from "./sprites";

const [MID, DEEP] = ["#66cfa7", "#40b885"];
const TILES: Tile[] = [
  [0, 0, MID], [2, 0, MID], [8, 0, MID], [12, 0, MID],
  [1, 1, DEEP], [1, 2, MID], [2, 3, MID], [0, 4, DEEP], [1, 4, MID],
  [1, 5, DEEP], [0, 6, DEEP], [2, 7, MID],
];

/** Position on the board in percent, width in percent, rotation in degrees. */
const STICKERS: [SpriteName, number, number, number, number][] = [
  ["scroll", 13, 13, 11, -9],
  ["sakura", 39, 9, 11, 6],
  ["pagoda", 72, 7, 11.5, 3],
  ["lantern", 56, 11, 8.5, 10],
  ["fuji", 5, 41, 12, 0],
  ["wave", 30, 36, 12, -4],
  ["koi", 43, 50, 12.5, 14],
  ["torii", 61, 43, 11.5, -5],
  ["onigiri", 81, 40, 10, 8],
  ["hanko", 15, 66, 8.5, -12],
  ["bonsai", 30, 69, 11.5, 4],
  ["fan", 49, 74, 11.5, -8],
  ["tea", 66, 74, 12, 5],
  ["daruma", 81, 67, 12.5, -6],
];

/** A board of stickers. They come off: each one can be dragged. */
export function StickerArt() {
  const boardRef = useRef<HTMLDivElement>(null);
  return (
    <div aria-hidden className="relative aspect-[15/9] overflow-hidden">
      <Mosaic base="#95e8ca" line="#7fdcb8" tiles={TILES} />
      <div
        ref={boardRef}
        className="absolute bottom-0 left-[20%] right-0 top-[11.1%] border-l-[10px] border-t-[10px] border-[#b9560f] bg-[linear-gradient(160deg,#027346,#025c3a_55%,#026b43)]"
      >
        {STICKERS.map(([name, x, y, width, rotate], index) => (
          <motion.div
            key={name}
            drag
            dragConstraints={boardRef}
            dragMomentum={false}
            dragElastic={0}
            whileDrag={{ zIndex: 20 }}
            className="absolute cursor-grab active:cursor-grabbing"
            style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, rotate, zIndex: index }}
          >
            <Pixel name={name} sticker className="pointer-events-none h-auto w-full" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
