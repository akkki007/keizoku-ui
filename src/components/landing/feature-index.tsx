"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { PixelIcon } from "./pixel";

/** The rail beside the features. Marks the one you are reading. */
export function FeatureIndex({ items }: { items: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState(items[0].id);

  useEffect(() => {
    // A band across the middle of the screen: whatever crosses it is current.
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit) setCurrent(hit.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const { id } of items) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page" className="sticky top-[88px] my-10 w-[228px]">
      <ul className="overflow-hidden rounded-[10px] border border-border">
        {items.map(({ id, label }) => (
          <li key={id} className="border-b border-border last:border-b-0">
            <a
              href={`#${id}`}
              aria-current={current === id ? "true" : undefined}
              className={cn(
                "flex h-[52px] items-center gap-2.5 px-4 text-[16px] tracking-[-0.01em] transition-colors duration-[var(--k-dur-1)] hover:text-foreground",
                current === id ? "font-medium text-foreground" : "text-muted-foreground",
              )}
            >
              {label}
              {current === id && <PixelIcon name="arrow" className="h-2.5" />}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
