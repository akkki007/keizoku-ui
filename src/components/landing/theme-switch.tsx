"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { PixelIcon } from "./pixel";

const THEMES = [
  { value: "system", label: "System theme", icon: "monitor" },
  { value: "light", label: "Light theme", icon: "sun" },
  { value: "dark", label: "Dark theme", icon: "moon" },
] as const;

const subscribe = () => () => {};

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  // The choice lives in localStorage, so the server cannot know it.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <div role="group" aria-label="Theme" className="flex rounded-md border border-border bg-muted p-[3px]">
      {THEMES.map(({ value, label, icon }) => {
        const selected = mounted && theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={selected}
            onClick={() => setTheme(value)}
            className={cn(
              "grid size-8 place-items-center rounded-[4px] border transition-colors duration-[var(--k-dur-1)]",
              selected ? "border-border bg-background" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            <PixelIcon name={icon} />
          </button>
        );
      })}
    </div>
  );
}
