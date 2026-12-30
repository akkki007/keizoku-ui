"use client";

import { useState } from "react";
import { useCopy } from "@/components/docs/use-copy";
import { cn } from "@/lib/utils";
import { Mosaic, type Tile } from "./mosaic";
import { Pixel, PixelIcon, type IconName } from "./pixel";

const LIGHT = "#ff7d4d";
const TILES: Tile[] = [
  [2, 0, LIGHT], [3, 0, LIGHT], [2, 1, LIGHT], [3, 1, LIGHT], [6, 1, "#ff5c22"], [9, 0, LIGHT],
  [12, 1, LIGHT], [1, 4, LIGHT], [13, 4, "#ff6a30"], [2, 7, LIGHT], [5, 7, LIGHT], [6, 7, LIGHT],
  [5, 8, LIGHT], [6, 8, LIGHT], [11, 8, LIGHT], [14, 7, LIGHT],
];

/** Icon, then its centre on the 15 × 9 ground. */
const NODES: [IconName, number, number][] = [
  ["stack", 3, 1], ["drop", 9.5, 0.5], ["moon", 12.5, 1.5], ["link", 1.5, 4.5],
  ["copy", 2.5, 7.5], ["terminal", 6, 8], ["check", 11.5, 8.5],
];

const ITEMS: { name: string; label: string; icon: IconName }[] = [
  { name: "effort-slider", label: "A slider that ends in a field of stars", icon: "stack" },
  { name: "socials", label: "A rail of marks that spreads on hover", icon: "link" },
  { name: "weather-widget", label: "The sky in halftone and the hours ahead", icon: "cloud" },
];

/** Pick a component, copy its command. */
export function RegistryArt() {
  const [name, setName] = useState(ITEMS[0].name);
  const { hasCopied, status, copy } = useCopy();
  const command = `npx shadcn@latest add "https://keizoku.akkki.tech/r/${name}.json"`;

  return (
    <div className="relative aspect-[15/9] overflow-hidden max-sm:aspect-[4/3]">
      <Mosaic base="#ff4d0e" line="#ff7a3c" tiles={TILES} />
      <svg aria-hidden viewBox="0 0 15 9" className="absolute inset-0 size-full max-sm:hidden" fill="none" stroke="#ffc9a8" strokeWidth="0.03">
        <path d="M9 .5h-1v1.5M12.5 2v.5H15M2 4.5h.5v-1h.5M3 7.5h2M11.5 8v-1" />
      </svg>
      <div aria-hidden className="absolute inset-0 text-white max-sm:hidden">
        {NODES.map(([icon, x, y]) => (
          <span
            key={icon}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${(x / 15) * 100}%`, top: `${(y / 9) * 100}%` }}
          >
            <PixelIcon name={icon} className="h-3 lg:h-3.5" />
          </span>
        ))}
      </div>

      <div className="absolute left-1/2 top-[29%] w-[min(88%,340px)] -translate-x-1/2">
        <Pixel name="daruma" className="absolute bottom-full right-[15%] w-7" />
        <div className="flex h-11 items-center gap-3 rounded-md bg-white pl-3 pr-1.5 text-[#1a1a18]">
          <PixelIcon name="terminal" className="h-3" />
          <code className="min-w-0 flex-1 truncate font-mono text-[12px]">
            shadcn add <strong className="font-medium text-[#c93a05]">{name}</strong>
          </code>
          <span className="sr-only" role="status">{status}</span>
          <button
            type="button"
            onClick={() => copy(command)}
            aria-label={`Copy the command for ${name}`}
            className="grid size-8 place-items-center rounded bg-[#1c1b2b] text-white transition-colors duration-[var(--k-dur-1)] hover:bg-[#3a3950]"
          >
            <PixelIcon name={hasCopied ? "check" : "copy"} />
          </button>
        </div>
        <div role="group" aria-label="Component" className="mt-1.5 rounded-md bg-white p-1 text-[#1a1a18]">
          {ITEMS.map((item) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={name === item.name}
              onClick={() => setName(item.name)}
              className={cn(
                "flex h-8 w-full items-center gap-3 rounded px-2.5 text-left text-[12px] transition-colors duration-[var(--k-dur-1)] sm:text-[13px]",
                name === item.name ? "bg-[#f3f2ee]" : "hover:bg-[#f8f7f4]",
              )}
            >
              <span className="grid w-3.5 place-items-center"><PixelIcon name={item.icon} className="h-2.5" /></span>
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
