"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface Heading {
  id: string;
  label: string;
}

/** Graduations drawn for each heading. The first is the long one. */
const TICKS = 4;

/** What is on this page, against a ruler. The graduations lengthen around the
 *  part being read, and the ones already passed are inked. */
export function ContentsRuler({ headings }: { headings: Heading[] }) {
  const [current, setCurrent] = useState(headings[0]?.id);

  useEffect(() => {
    const targets = headings
      .map(({ id }) => document.getElementById(id))
      .filter((element) => element !== null);
    if (!targets.length) return;

    let frame = 0;
    const read = () => {
      frame = 0;
      const { scrollHeight } = document.documentElement;
      // The last heading may never reach the line, so the foot of the page counts.
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= scrollHeight - 4;
      const passed = targets.filter((element) => element.getBoundingClientRect().top < 160);
      setCurrent((atEnd ? targets : passed).at(-1)?.id ?? targets[0].id);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(read);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  const active = headings.findIndex(({ id }) => id === current);

  return (
    <nav aria-label="On this page">
      <p className="text-[12px] text-muted-foreground">On this page</p>
      <ul className="mt-3">
        {headings.map(({ id, label }, index) => {
          const near = Math.abs(index - active);
          return (
            <li key={id} className="relative flex h-7">
              <span
                aria-hidden
                className="flex w-5 shrink-0 flex-col items-end justify-between py-[3px]"
              >
                {Array.from({ length: TICKS }, (_, tick) => (
                  <span
                    key={tick}
                    className={cn(
                      "h-px transition-[width,background-color] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)]",
                      index <= active ? "bg-brand" : "bg-foreground/25",
                    )}
                    style={{ width: Math.max(3, 14 - near * 5) - (tick ? 3 : 0) }}
                  />
                ))}
              </span>
              <a
                href={`#${id}`}
                aria-current={index === active ? "true" : undefined}
                className={cn(
                  "ml-2 flex min-w-0 flex-1 items-center border-l pl-3 text-[13px] transition-colors duration-[var(--k-dur-1)]",
                  index === active
                    ? "border-brand font-medium text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="truncate">{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
