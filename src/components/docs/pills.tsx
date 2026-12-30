"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A choice of a few, in one capsule. Arrow keys move and choose, as tabs do. */
export function Pills<T extends string>({
  id,
  label,
  options,
  value,
  onValueChange,
  className,
}: {
  /** Shared with the panel: `${id}-panel`. */
  id: string;
  label: string;
  options: readonly { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  const go = (index: number) => {
    const next = (index + options.length) % options.length;
    onValueChange(options[next].value);
    listRef.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      className={cn(
        "flex w-max max-w-full overflow-x-auto rounded-full bg-muted p-1 [scrollbar-width:none]",
        className,
      )}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            id={`${id}-${option.value}`}
            aria-selected={selected}
            aria-controls={`${id}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onValueChange(option.value)}
            onKeyDown={(event) => {
              const to = {
                ArrowRight: index + 1,
                ArrowLeft: index - 1,
                Home: 0,
                End: options.length - 1,
              }[event.key];
              if (to === undefined) return;
              event.preventDefault();
              go(to);
            }}
            className={cn(
              "flex h-7 shrink-0 cursor-pointer items-center gap-2 rounded-full px-3 text-[13px] transition-colors duration-[var(--k-dur-1)]",
              selected
                ? "bg-background font-medium text-foreground shadow-[0_0_0_1px_var(--border)] dark:bg-accent"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
