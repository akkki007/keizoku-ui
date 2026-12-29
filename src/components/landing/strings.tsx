"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Pixel } from "./pixel";
import type { SpriteName } from "./sprites";

const ROWS: { shift: string; items: { label: string; sprite?: SpriteName }[] }[] = [
  {
    shift: "",
    items: [{ label: "Class names" }, { label: "Source code", sprite: "scroll" }, { label: "Bundle size" }],
  },
  {
    shift: "lg:translate-x-[72px]",
    items: [
      { label: "Markup", sprite: "brush" },
      { label: "Design tokens", sprite: "sakura" },
      { label: "Release schedule" },
    ],
  },
  {
    shift: "lg:-translate-x-[72px]",
    items: [
      { label: "Dark mode" },
      { label: "Motion", sprite: "wave" },
      { label: "Component API", sprite: "hanko" },
    ],
  },
  {
    shift: "lg:translate-x-[72px]",
    items: [{ label: "Naming" }, { label: "Breaking changes" }, { label: "Folder structure" }],
  },
];

/* Where each row's strings meet the edges of the section, as offsets from the
   row's own line. The first runs through the tags; the second passes behind. */
const ENDS = [
  { through: [-122, 41], behind: [-64, -122] },
  { through: [-79, 38], behind: [38, -132] },
  { through: [-39, 79], behind: [79, -40] },
  { through: [65, 122], behind: [122, 65] },
];

interface Line {
  row: number;
  d: string;
}

export function Strings() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [activeRow, setActiveRow] = useState<number | null>(null);
  const reduced = useReducedMotion();

  /* The strings tie to wherever the tags land, so they are measured rather
     than drawn to fixed points: labels and widths can change freely. */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const box = stage.getBoundingClientRect();
      const next: Line[] = [];
      stage.querySelectorAll<HTMLElement>("[data-row]").forEach((row, index) => {
        const { through, behind } = ENDS[index];
        const tags = [...row.children].map((tag) => {
          const rect = tag.getBoundingClientRect();
          return { left: rect.left - box.left, right: rect.right - box.left, y: rect.top - box.top + rect.height / 2 };
        });
        const [first, last] = [tags[0], tags[tags.length - 1]];
        next.push({ row: index, d: `M0 ${first.y + through[0]}L${first.left} ${first.y}` });
        tags.slice(1).forEach((tag, i) => {
          next.push({ row: index, d: `M${tags[i].right} ${tags[i].y}L${tag.left} ${tag.y - 5}` });
        });
        next.push({ row: index, d: `M${last.right} ${last.y}L${box.width} ${last.y + through[1]}` });
        next.push({ row: index, d: `M0 ${first.y + behind[0]}L${box.width} ${last.y + behind[1]}` });
      });
      setLines(next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="overflow-hidden bg-muted px-4 py-20 lg:h-[801px] lg:px-0 lg:pb-0 lg:pt-32">
      <h2 className="mx-auto max-w-[700px] max-lg:text-balance text-center font-display text-[36px] font-medium leading-[1.08] tracking-[-0.045em] lg:text-[56px] lg:leading-[60px]">
        No package should hold the strings to your
      </h2>

      <div ref={stageRef} className="relative mt-14 flex flex-col gap-[22px] lg:mt-[97px]">
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible max-lg:hidden">
          {lines.map(({ row, d }, index) => (
            <motion.path
              key={index}
              d={d}
              fill="none"
              strokeWidth={1}
              className={cn(
                "transition-[stroke] duration-[var(--k-dur-1)]",
                activeRow === row ? "stroke-brand" : "stroke-foreground/20",
              )}
              initial={reduced ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.64, delay: row * 0.08, ease: "linear" }}
            />
          ))}
        </svg>

        {ROWS.map(({ shift, items }, row) => (
          <ul
            key={row}
            data-row
            onPointerEnter={() => setActiveRow(row)}
            onPointerLeave={() => setActiveRow(null)}
            className={cn("relative flex flex-wrap justify-center gap-x-4 gap-y-3 lg:gap-x-10", shift)}
          >
            {items.map(({ label, sprite }) => (
              <li
                key={label}
                className={cn(
                  "relative flex h-[50px] items-center gap-3 whitespace-nowrap border border-border px-4 text-[18px] tracking-[-0.02em] lg:text-[23px]",
                  "before:absolute before:-left-0.5 before:top-1/2 before:size-1 before:-translate-y-1/2 before:bg-foreground",
                  "after:absolute after:-right-0.5 after:top-1/2 after:size-1 after:-translate-y-1/2 after:bg-foreground",
                  sprite ? "bg-background font-medium text-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {sprite && <Pixel name={sprite} className="h-[26px] w-auto" />}
                {label}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
