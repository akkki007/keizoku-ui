"use client";

import { useSyncExternalStore } from "react";
import { CopyButton } from "./copy-button";
import { useCopy } from "./use-copy";

/** Each package manager's way of running something once. */
const RUNNERS = ["npx", "pnpm dlx", "bunx --bun", "yarn"] as const;
type Runner = (typeof RUNNERS)[number];

const KEY = "keizoku-runner";
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};
const read = (): Runner => {
  const saved = window.localStorage.getItem(KEY);
  return RUNNERS.find((runner) => runner === saved) ?? "npx";
};

/** One command. Press the first word to change package manager: every command
 *  on the site changes with it, and it is remembered. */
export function Command({ run }: { run: string }) {
  const runner = useSyncExternalStore(subscribe, read, () => "npx" as const);
  const { hasCopied, status, copy } = useCopy();
  const next = RUNNERS[(RUNNERS.indexOf(runner) + 1) % RUNNERS.length];

  return (
    <div className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl bg-muted pr-2">
      <span className="sr-only" role="status">
        {status}
      </span>
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap px-4 py-3 font-mono text-[13px] leading-5 [scrollbar-width:none]">
        <button
          type="button"
          onClick={() => {
            window.localStorage.setItem(KEY, next);
            listeners.forEach((listener) => listener());
          }}
          aria-label={`Using ${runner}. Switch to ${next}`}
          title={`Switch to ${next}`}
          className="cursor-pointer text-brand-text underline decoration-dotted underline-offset-4"
        >
          {runner}
        </button>{" "}
        {run}
      </code>
      <CopyButton
        copied={hasCopied}
        onClick={() => copy(`${runner} ${run}`)}
        aria-label="Copy command"
      />
    </div>
  );
}
