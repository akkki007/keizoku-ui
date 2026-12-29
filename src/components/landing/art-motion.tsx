import { Mosaic, type Tile } from "./mosaic";
import { PixelIcon } from "./pixel";

const [PALE, WARM, DEEP] = ["#ffe08a", "#ffc83a", "#ffad00"];
const TILES: Tile[] = [
  [3, 0, PALE], [4, 0, DEEP], [5, 0, DEEP], [10, 0, DEEP], [11, 0, DEEP], [13, 0, PALE],
  [0, 1, PALE], [1, 1, DEEP], [13, 1, DEEP], [14, 1, PALE, 1], [0, 2, WARM], [13, 2, PALE], [14, 2, WARM],
  [1, 3, DEEP], [14, 3, PALE], [2, 4, DEEP], [13, 4, DEEP], [1, 5, WARM], [12, 5, DEEP],
  [2, 6, PALE], [14, 6, PALE], [0, 7, PALE], [1, 7, PALE], [1, 8, DEEP], [2, 8, DEEP],
  [6, 8, PALE], [9, 8, DEEP], [10, 8, DEEP, 1], [12, 7, DEEP], [13, 7, DEEP], [12, 8, DEEP], [13, 8, DEEP],
];

/* Seven columns of nine steps. "#" is a step that is travelling. */
const SCORE = [
  "..#...#", ".##.###", "###.#..", ".......", "...#...", ".....#.", "####.##", ".......", ".#...#.",
];

/** The motion scale as a score: a playhead crosses it, one step at a time. */
export function MotionArt() {
  return (
    <div aria-hidden className="relative aspect-[15/9] overflow-hidden">
      <Mosaic base="#ffd355" line="#ffdf80" tiles={TILES} />
      <div className="absolute inset-x-[17.6%] inset-y-[11.1%] bg-[linear-gradient(100deg,#ffa800,#ffc400)]" />
      <svg viewBox="0 0 15 9" className="absolute inset-0 size-full" fill="none" stroke="#a65a00" strokeWidth="0.03">
        <path d="M2 1.5h.5v1h.14M12.36 .5h.5v2h-.5M12.36 4.5h1M1.5 8V5.5h1.14" />
      </svg>
      <div className="absolute inset-0 text-[#a65a00]">
        <PixelIcon name="bolt" className="absolute left-[33.3%] top-[5.5%] h-3 -translate-x-1/2 -translate-y-1/2 lg:h-4" />
        <PixelIcon name="stack" className="absolute left-[10%] top-[16.6%] h-3 -translate-x-1/2 -translate-y-1/2 lg:h-3.5" />
        <PixelIcon name="search" className="absolute left-[90%] top-1/2 h-3 -translate-x-1/2 -translate-y-1/2 lg:h-3.5" />
        <Label className="left-[73.3%] top-[5.5%]">Ease travel</Label>
        <Label className="left-[13.3%] top-[94.5%]">640ms</Label>
        <Label className="left-[86.6%] top-[88.8%] text-center">Ease<br />draw</Label>
      </div>

      <div className="absolute left-1/2 top-[22%] flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded bg-white p-1 pl-2 text-[clamp(8px,0.76vw,11px)] font-medium text-[#1a1a18]">
        Motion
        <span className="ml-1 rounded-sm bg-[#ff5228] px-1.5 font-mono">200ms</span>
        <span className="rounded-sm bg-[#3799fc] px-1.5 font-mono">still</span>
      </div>
      <div className="absolute left-[29.6%] top-[31%] grid h-[43.5%] w-[40.8%] grid-cols-7 gap-x-[4%] gap-y-[3.5%] rounded-md bg-white p-[2.2%]">
        {SCORE.flatMap((row, y) =>
          [...row].map((step, x) => (
            <span
              key={`${x}-${y}`}
              className={step === "#" ? "landing-step relative bg-[#ff5228]" : "relative bg-[#3799fc]"}
              style={{ animationDelay: `${x * 200}ms` }}
            >
              <span className="absolute left-[14%] top-1/2 h-px w-1/2 bg-black/40" />
            </span>
          )),
        )}
      </div>
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <span className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[clamp(6px,0.7vw,10px)] uppercase tracking-[0.12em] ${className}`}>
      {children}
    </span>
  );
}
