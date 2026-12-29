"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Mosaic, type Tile } from "./mosaic";
import { Pixel } from "./pixel";
import { PALETTE } from "./sprites";

const [SOFT, MID, DEEP] = ["#8cc8ff", "#4fadff", "#0a78e8"];
const TILES: Tile[] = [
  [0, 0, DEEP], [2, 0, MID], [8, 0, SOFT], [12, 0, SOFT],
  [1, 1, SOFT], [5, 1, MID], [6, 1, SOFT], [1, 2, MID], [4, 2, SOFT],
  [0, 4, DEEP], [1, 4, MID], [3, 4, SOFT], [4, 4, MID, 1],
  [1, 5, SOFT], [2, 5, SOFT], [0, 6, MID], [3, 6, MID], [2, 7, SOFT], [3, 7, SOFT],
  [8, 7, SOFT], [4, 8, MID], [7.45, 8, MID, 1], [12, 8, SOFT],
];

const INKS = [
  { name: "shu", label: "Vermilion", main: PALETTE.o, shade: PALETTE.r, value: "oklch(0.62 0.19 35)" },
  { name: "ai", label: "Indigo", main: "#3799fc", shade: "#1767cf", value: "oklch(0.67 0.17 253)" },
  { name: "matcha", label: "Matcha", main: "#3fb27f", shade: "#1d7a52", value: "oklch(0.69 0.13 160)" },
  { name: "sumi", label: "Ink", main: "#4a4945", shade: "#26251f", value: "oklch(0.40 0.01 85)" },
];

/** Change the token and the daruma changes with it. */
export function TokensArt() {
  const [ink, setInk] = useState(INKS[0]);

  const line = (name: string, value: string) => (
    <>
      {"  "}
      <span className="text-white/45">{name}:</span> {value};{"\n"}
    </>
  );

  return (
    <div className="relative aspect-[15/9] overflow-hidden">
      <Mosaic base="#b8dcff" line="#a3d0fb" tiles={TILES} />

      <pre
        aria-hidden
        className="absolute bottom-[4.4%] left-[59.7%] right-0 top-[4.4%] m-0 overflow-hidden rounded-l-md bg-[#1c1b2b] py-[5%] pl-[7.8%] font-mono text-[clamp(5px,0.68vw,10px)] leading-[1.75] text-white"
      >
        <span className="text-white/45">{"/* globals.css */"}</span>
        {"\n"}:root {"{\n"}
        {line("--background", "var(--sumi-50)")}
        {line("--foreground", "var(--sumi-950)")}
        {line("--muted", "var(--sumi-100)")}
        {line("--card", "oklch(1 0 0)")}
        {line("--radius", "0.375rem")}
        {"\n"}
        <span className="text-white/45">{"  /* the one accent */\n"}</span>
        <span className="-mx-1 rounded-sm bg-white/15 px-1">{`  --brand: ${ink.value};`}</span>
        {"\n\n"}
        {line("--k-dur-1", "120ms")}
        {line("--k-dur-2", "200ms")}
        {line("--k-dur-3", "320ms")}
        {"}"}
      </pre>

      <div className="absolute left-1/3 top-[18%] flex w-1/3 flex-col rounded-lg bg-white p-[2.2%]">
        <div className="grid aspect-square place-items-center bg-[linear-gradient(#e9e9e6_1px,transparent_1px),linear-gradient(90deg,#e9e9e6_1px,transparent_1px)] bg-[size:6.25%_6.25%] outline outline-1 -outline-offset-1 outline-[#e9e9e6]">
          <Pixel
            name="daruma"
            className="w-1/2"
            recolor={{ [PALETTE.o]: ink.main, [PALETTE.r]: ink.shade }}
          />
        </div>
        <div role="group" aria-label="Accent colour" className="mt-[8%] flex justify-center gap-[6%]">
          {INKS.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setInk(item)}
              aria-label={item.label}
              aria-pressed={ink.name === item.name}
              className={cn(
                "relative size-5 outline-offset-2 after:absolute after:-inset-1.5 max-sm:size-4",
                ink.name === item.name && "outline outline-2 outline-[#1a1a18]",
              )}
              style={{ background: item.main }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
