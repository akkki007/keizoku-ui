"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Tabs, TabPanel } from "./tabs";

const TABS = [
  { value: "desktop", label: "Desktop" },
  { value: "phone", label: "Phone" },
] as const;
type View = (typeof TABS)[number]["value"];

const PHONE = { width: 390, height: 780 };

export interface BlockPreviewProps {
  /** The route under /preview. */
  name: string;
  title: string;
  /** How tall the block is at `width`. */
  height: number;
  width?: number;
}

/** A section on a page of its own, seen through a frame. It is laid out at a
 *  desktop's width and scaled to the reading column, so its breakpoints answer
 *  to the size it is pretending to be. */
export function BlockPreview({ name, title, height, width = 1440 }: BlockPreviewProps) {
  const [view, setView] = useState<View>("desktop");
  const [column, setColumn] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const phone = view === "phone";
  const frame = phone ? PHONE : { width, height };
  const scale = column ? Math.min(1, column / frame.width) : 0;

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const watch = new ResizeObserver(() => setColumn(box.clientWidth));
    watch.observe(box);
    return () => watch.disconnect();
  }, []);

  return (
    <div className="my-6 mb-10 min-w-0 rounded-lg bg-muted p-1">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-2 px-1">
        <span className="ml-1 min-w-0 truncate font-mono text-[11px] uppercase tracking-[0.14em] text-meta">
          {title}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <a
            href={`/preview/${name}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${title.toLowerCase()} on its own page`}
            title="Open on its own page"
            className="grid size-6 shrink-0 place-items-center rounded-full text-meta transition-colors duration-[var(--k-dur-1)] hover:bg-accent hover:text-foreground"
          >
            <ArrowUpRight aria-hidden className="size-3.5" />
          </a>
          <Tabs id={id} label="Screen size" tabs={TABS} value={view} onValueChange={setView} />
        </div>
      </div>
      <div className="min-w-0 overflow-hidden rounded-md border border-border bg-card">
        <TabPanel id={id} value={view} className="min-w-0">
          <div
            ref={boxRef}
            className="relative w-full overflow-hidden"
            style={{
              aspectRatio: phone ? undefined : `${width} / ${height}`,
              height: phone ? PHONE.height * scale : undefined,
            }}
          >
            {scale > 0 && (
              <iframe
                src={`/preview/${name}`}
                title={`${title}, live`}
                loading="lazy"
                className="absolute left-1/2 top-0 origin-top border-0"
                style={{
                  width: frame.width,
                  height: frame.height,
                  transform: `translateX(-50%) scale(${scale})`,
                }}
              />
            )}
          </div>
        </TabPanel>
      </div>
    </div>
  );
}
