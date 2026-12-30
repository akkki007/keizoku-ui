"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** A page of the site seen through a frame. It is laid out at the size it is
 *  pretending to be and scaled to fit, so its breakpoints answer to that size
 *  rather than to the column it is shown in. */
export function FramedPage({
  name,
  title,
  width,
  height,
  still = false,
  className,
}: {
  /** The route under /preview. */
  name: string;
  title: string;
  width: number;
  height: number;
  /** A picture of the page rather than the page. */
  still?: boolean;
  className?: string;
}) {
  const [column, setColumn] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const scale = column ? Math.min(1, column / width) : 0;

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const watch = new ResizeObserver(() => setColumn(box.clientWidth));
    watch.observe(box);
    return () => watch.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      inert={still}
      className={cn("relative w-full overflow-hidden", className)}
      style={{
        height: scale ? height * scale : undefined,
        aspectRatio: scale ? undefined : `${width} / ${height}`,
      }}
    >
      {scale > 0 && (
        <iframe
          src={`/preview/${name}`}
          title={title}
          loading="lazy"
          tabIndex={still ? -1 : undefined}
          className="absolute left-1/2 top-0 origin-top border-0"
          style={{ width, height, transform: `translateX(-50%) scale(${scale})` }}
        />
      )}
    </div>
  );
}
