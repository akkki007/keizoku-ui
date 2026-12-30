"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { PixelIcon } from "@/components/landing/pixel";
import { cn } from "@/lib/utils";
import { FramedPage } from "./framed-page";
import { Pills } from "./pills";
import { SourceBrowser } from "./source-browser";

const VIEWS = [
  { value: "preview", label: "Preview", icon: <PixelIcon name="eye" className="h-2" /> },
  { value: "code", label: "Code", icon: <PixelIcon name="code" className="h-2" /> },
] as const;
const SCREENS = [
  { value: "desktop", label: "Desktop" },
  { value: "phone", label: "Phone" },
] as const;
const PHONE = { width: 390, height: 780 };

const tool =
  "flex h-7 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-2.5 text-[12px] text-muted-foreground transition-colors duration-[var(--k-dur-1)] hover:text-foreground";

/** The component, live, and its source. */
export function ComponentPreview({
  name,
  demo,
  title,
  ground,
  page,
  compact,
  children,
}: {
  name: string;
  /** Which demo the full view opens. */
  demo: string;
  title: string;
  ground: string;
  page?: { width: number; height: number };
  /** A second look at the same component: no source, less room. */
  compact?: boolean;
  children?: ReactNode;
}) {
  const id = useId();
  const [view, setView] = useState<(typeof VIEWS)[number]["value"]>("preview");
  const [screen, setScreen] = useState<(typeof SCREENS)[number]["value"]>("desktop");
  const [run, setRun] = useState(0);
  const [full, setFull] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <div className="min-w-0">
      {!compact && (
        <Pills
          id={id}
          label="Preview or code"
          options={VIEWS}
          value={view}
          onValueChange={setView}
          className="mb-3"
        />
      )}
      <div
        id={`${id}-panel`}
        role={compact ? undefined : "tabpanel"}
        aria-labelledby={compact ? undefined : `${id}-${view}`}
        className="min-w-0"
      >
        {view === "code" ? (
          <SourceBrowser name={name} />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-muted">
            <div className="flex h-11 items-center justify-end gap-1.5 border-b border-border px-2">
              {page && (
                <Pills
                  id={`${id}-screen`}
                  label="Screen size"
                  options={SCREENS}
                  value={screen}
                  onValueChange={setScreen}
                  className="mr-auto"
                />
              )}
              <button type="button" onClick={() => setRun(run + 1)} className={tool}>
                <PixelIcon name="replay" className="h-[9px]" />
                Replay
              </button>
              <button
                type="button"
                onClick={() => {
                  setFull(true);
                  dialogRef.current?.showModal();
                }}
                className={tool}
              >
                <PixelIcon name="expand" className="h-[9px]" />
                Full preview
              </button>
              <a
                href={`/preview/${demo}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${title} on its own page`}
                className={cn(tool, "px-2")}
              >
                <PixelIcon name="external" className="h-[9px]" />
              </a>
            </div>
            {page ? (
              <div id={`${id}-screen-panel`} className={screen === "phone" ? "py-6" : undefined}>
                <FramedPage
                  key={`${screen}-${run}`}
                  name={demo}
                  title={`${title}, live`}
                  {...(screen === "phone" ? PHONE : page)}
                  className={screen === "phone" ? "mx-auto max-w-[390px] rounded-xl" : undefined}
                />
              </div>
            ) : (
              <div
                key={run}
                className={cn(
                  "flex items-center justify-center px-4 py-12 sm:px-8",
                  !compact && "min-h-[440px]",
                  ground,
                )}
              >
                {children}
              </div>
            )}
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={`${title}, full preview`}
        onClose={() => setFull(false)}
        className="m-auto h-[calc(100dvh-32px)] max-h-none w-[calc(100vw-32px)] max-w-none overflow-hidden rounded-xl border border-border bg-background p-0 text-foreground backdrop:bg-black/60"
      >
        <div className="flex h-11 items-center justify-between border-b border-border pl-4 pr-2">
          <span className="text-[13px] font-medium">{title}</span>
          <button type="button" onClick={() => dialogRef.current?.close()} className={tool}>
            <PixelIcon name="close" className="h-2" />
            Close
          </button>
        </div>
        {/* Only while it is open, so a closed one costs nothing. */}
        {full && (
          <iframe
            src={`/preview/${demo}`}
            title={`${title}, full size`}
            className="h-[calc(100%-44px)] w-full border-0"
          />
        )}
      </dialog>
    </div>
  );
}
