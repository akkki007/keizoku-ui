"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* A drop zone and what has been dropped on it: files and links as rows, a
 * voice note you can play, pictures as thumbnails.
 *
 * Every measurement is taken from one drawing in which a row's text is 20
 * units, and written in ems of the root. The width is the container's, so the
 * type scales with one font size and the rows stretch on their own. */

/** Units of the drawing to ems. */
const e = (units: number) => `${units / 20}em`;

export type Attachment = {
  id: string;
  name: string;
  /** A file downloads, a link opens, a picture is a thumbnail, and audio
   *  plays in place. Media is a picture shown as a row. */
  kind: "file" | "link" | "media" | "audio" | "image";
  /** Shown as given: "32.4MB", or for a link something like "Wen". */
  detail?: string;
  /** Where it is. Audio plays it, a picture shows it, the rest link to it. */
  src?: string;
  /** Length of a voice note in seconds, until the audio itself says. */
  duration?: number;
  /** Where a voice note starts, in seconds. */
  position?: number;
};

export interface FileAttachmentsProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "onDrop" | "title"
> {
  defaultAttachments?: Attachment[];
  /** Told of the whole list each time something is added or removed. */
  onAttachmentsChange?: (attachments: Attachment[]) => void;
  /** Handed the real files, to upload. */
  onFiles?: (files: File[]) => void;
  /** In megabytes. Anything larger is refused, and said so. */
  maxSize?: number;
  /** As the file picker takes it: "image/*,.pdf". */
  accept?: string;
  title?: string;
}

const SANS = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';

function size(bytes: number, gap = "") {
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1).replace(/\.0$/, "")}${gap}MB`;
  return `${Math.max(1, Math.round(bytes / 1e3))}${gap}KB`;
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export function FileAttachments({
  defaultAttachments = [],
  onAttachmentsChange,
  onFiles,
  maxSize = 500,
  accept,
  title = "Attachments",
  className,
  style,
  ...props
}: FileAttachmentsProps) {
  const [items, setItems] = React.useState(defaultAttachments);
  const [leaving, setLeaving] = React.useState<string[]>([]);
  const [over, setOver] = React.useState(false);
  const [problem, setProblem] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const made = React.useRef<string[]>([]);
  const inputId = React.useId();

  /* Previews made from dropped files are held by the page until let go. */
  React.useEffect(() => {
    const urls = made.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const update = (next: Attachment[]) => {
    setItems(next);
    onAttachmentsChange?.(next);
  };

  const add = (list: FileList | null) => {
    const files = [...(list ?? [])];
    if (!files.length) return;
    const fits = files.filter((file) => file.size <= maxSize * 1e6);
    const refused = files.length - fits.length;
    setProblem(
      refused ? `${refused === 1 ? "One file is" : `${refused} files are`} over ${maxSize}MB.` : "",
    );
    if (!fits.length) return;
    onFiles?.(fits);
    update([
      ...items,
      ...fits.map((file): Attachment => {
        const src = URL.createObjectURL(file);
        made.current.push(src);
        const kind = file.type.startsWith("image/")
          ? "image"
          : file.type.startsWith("audio/")
            ? "audio"
            : "file";
        return {
          id: src,
          name: file.name,
          kind,
          src,
          detail: size(file.size, kind === "image" ? " " : ""),
        };
      }),
    ]);
  };

  /* Folds away first, then goes. */
  const remove = (id: string) => {
    setLeaving((ids) => [...ids, id]);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        setLeaving((ids) => ids.filter((other) => other !== id));
        setItems((current) => {
          const next = current.filter((item) => item.id !== id);
          if (next.length !== current.length) queueMicrotask(() => onAttachmentsChange?.(next));
          return next;
        });
      },
      still ? 0 : 200,
    );
  };

  const rows = items.filter((item) => item.kind !== "image");
  const pictures = items.filter((item) => item.kind === "image");
  const browse = () => inputRef.current?.click();

  return (
    <section
      aria-label={title}
      className={cn("w-full text-[14px] leading-none text-[#6e6e6e]", className)}
      style={{ fontFamily: SANS, ...style }}
      {...props}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        multiple
        accept={accept}
        className="peer sr-only"
        onChange={(event) => {
          add(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
      />
      <label
        htmlFor={inputId}
        data-over={over || undefined}
        onDragEnter={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          add(event.dataTransfer.files);
        }}
        className="group/zone block cursor-pointer border-solid border-white bg-[#ececec] outline-offset-4 transition-colors duration-[var(--k-dur-2)] hover:bg-[#e8e8e8] peer-focus-visible:outline-2 peer-focus-visible:outline-[#444] data-over:bg-[#e2e2e2]"
        style={{
          marginInline: e(5.5),
          padding: `${e(29)} ${e(28.5)} ${e(29.5)}`,
          borderWidth: e(6),
          borderRadius: e(63),
        }}
      >
        <span
          className="relative flex flex-col items-center justify-center bg-white text-center"
          style={{
            height: e(194.5),
            borderRadius: e(17),
            gap: e(9),
            paddingTop: e(5),
            paddingInline: e(16),
          }}
        >
          <svg aria-hidden className="absolute inset-0 size-full overflow-visible">
            <rect
              width="100%"
              height="100%"
              rx={e(17)}
              fill="none"
              stroke="currentColor"
              className="text-[#a6a6a6] transition-colors duration-[var(--k-dur-2)] group-hover/zone:text-[#7c7c7c] group-hover/zone:[animation:keizoku-march_900ms_linear_infinite] group-data-over/zone:text-[#444] group-data-over/zone:[animation:keizoku-march_450ms_linear_infinite] motion-reduce:[animation:none]!"
              style={{ strokeWidth: e(1.8), strokeDasharray: `${e(11)} ${e(11.6)}` }}
            />
          </svg>
          <span
            className="text-[#6b6b6b]"
            style={{
              fontSize: `${24 / 20}em`,
              fontWeight: 640,
              letterSpacing: "0.002em",
              lineHeight: 1.02,
            }}
          >
            {over ? "Drop to attach." : "Drag and drop files here or click to browse."}
          </span>
          <span
            className="text-[#757575]"
            style={{ fontSize: `${22 / 20}em`, letterSpacing: "0.02em", lineHeight: 1.1 }}
          >
            Maximum {maxSize}MB File Size
          </span>
        </span>
      </label>
      <style href="keizoku-file-attachments" precedence="component">
        {
          "@keyframes keizoku-march{to{stroke-dashoffset:-1.13em}}@keyframes keizoku-row-in{from{grid-template-rows:0fr;clip-path:inset(0 100% 0 0)}to{grid-template-rows:1fr;clip-path:inset(0)}}"
        }
      </style>

      <div
        className="flex items-baseline justify-between"
        style={{ paddingInline: e(41), marginTop: e(35.5), marginBottom: e(26.5) }}
      >
        <h3
          className="m-0 font-semibold text-[#6b6b6b]"
          style={{
            fontSize: `${23.7 / 20}em`,
            letterSpacing: "0.022em",
            lineHeight: `${27 / 23.7}em`,
          }}
        >
          {title}
        </h3>
        <span role="status" className="text-[#b3261e]" style={{ fontSize: "0.8em" }}>
          {problem}
        </span>
      </div>

      <ul className="m-0 list-none p-0">
        {rows.map((item) => (
          <li
            key={item.id}
            className={cn(
              "m-0 grid p-0 transition-[grid-template-rows,opacity] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] [animation:keizoku-row-in_320ms_cubic-bezier(0.65,0,0.35,1)] motion-reduce:[animation:none]",
              leaving.includes(item.id) ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]",
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <Row item={item} onRemove={() => remove(item.id)} />
            </div>
          </li>
        ))}
      </ul>

      <div
        className="flex items-start"
        style={{ marginTop: e(rows.length ? 16.2 : 0), paddingLeft: e(1.8), gap: e(18) }}
      >
        <ul className="m-0 flex min-w-0 flex-1 list-none flex-wrap p-0" style={{ gap: e(10) }}>
          {pictures.map((item) => (
            <li
              key={item.id}
              className={cn(
                "relative m-0 bg-white p-0 transition-[clip-path,opacity] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)]",
                leaving.includes(item.id)
                  ? "opacity-0 [clip-path:inset(0_100%_0_0)]"
                  : "[clip-path:inset(-2em)]",
              )}
              style={{ marginTop: e(17), padding: e(5), borderRadius: e(31) }}
            >
              <span
                className="group/pic relative block overflow-hidden bg-[#dcdcdc]"
                style={{ width: e(131.4), height: e(131.4), borderRadius: e(26) }}
              >
                {item.src && (
                  <img
                    src={item.src}
                    alt={item.name}
                    className="size-full object-cover transition-transform duration-[600ms] ease-[var(--k-ease-travel)] group-hover/pic:scale-[1.06] motion-reduce:transition-none"
                  />
                )}
                {item.detail && (
                  <span
                    className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/50 text-white"
                    style={{
                      bottom: `${11.5 / 13.2}em`,
                      paddingInline: `${4.6 / 13.2}em`,
                      fontSize: `${13.2 / 20}em`,
                      fontWeight: 500,
                      letterSpacing: "0.02em",
                      lineHeight: `${17.6 / 13.2}em`,
                    }}
                  >
                    {item.detail}
                  </span>
                )}
              </span>
              <button
                type="button"
                aria-label={`Remove ${item.name}`}
                onClick={() => remove(item.id)}
                className="absolute grid cursor-pointer place-items-center rounded-full border-solid border-white bg-[#e4e4e0] text-[#5b5b57] outline-offset-2 transition-colors duration-[var(--k-dur-1)] before:absolute before:-inset-1.5 hover:bg-[#444] hover:text-white focus-visible:outline-2 focus-visible:outline-[#444]"
                style={{
                  width: e(41),
                  height: e(41),
                  top: e(-15.5),
                  right: e(-15.5),
                  borderWidth: e(5),
                }}
              >
                <Cross size={13} stroke={1.6} />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-label="Add files"
          onClick={browse}
          className="group/add grid shrink-0 cursor-pointer place-items-center border-solid border-white bg-[#ececec] text-[#3a3a3a] outline-offset-2 transition-colors duration-[var(--k-dur-1)] hover:bg-[#e2e2e2] focus-visible:outline-2 focus-visible:outline-[#444]"
          style={{
            width: e(141.4),
            height: e(141.4),
            marginTop: e(17),
            borderWidth: e(5),
            borderRadius: e(31),
          }}
        >
          <svg
            aria-hidden
            viewBox="0 0 22 22"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="transition-transform duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)] group-hover/add:rotate-90"
            style={{ width: e(22), height: e(22) }}
          >
            <path d="M11 1.5v19M1.5 11h19" />
          </svg>
        </button>
      </div>
    </section>
  );
}

/* ── Rows ──────────────────────────────────────────────────────────────── */

function Row({ item, onRemove }: { item: Attachment; onRemove: () => void }) {
  const audio = item.kind === "audio";
  return (
    <div className="bg-white" style={{ marginBottom: e(4.5), padding: e(6), borderRadius: e(32) }}>
      <div
        className="flex bg-[#ececec]"
        style={{ height: e(audio ? 93 : 63.5), padding: e(1.5), borderRadius: e(27) }}
      >
        <div
          className="relative flex min-w-0 flex-1 items-center bg-white"
          style={{ borderRadius: e(25), paddingLeft: e(12.5), paddingRight: e(12) }}
        >
          {audio ? <Voice item={item} /> : <Details item={item} />}
        </div>
        <button
          type="button"
          aria-label={`Remove ${item.name}`}
          onClick={onRemove}
          className="group/x grid shrink-0 cursor-pointer place-items-center rounded-r-[inherit] text-[#3a3a3a] outline-offset-[-0.3em] transition-colors duration-[var(--k-dur-1)] hover:text-[#b3261e] focus-visible:outline-2 focus-visible:outline-[#444]"
          style={{ width: e(67.5), paddingRight: e(6) }}
        >
          <Cross
            size={15.5}
            stroke={2}
            className="transition-transform duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)] group-hover/x:rotate-90"
          />
        </button>
      </div>
    </div>
  );
}

const strokeIcon = {
  "aria-hidden": true,
  viewBox: "0 0 28 28",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "shrink-0 text-[#3a3a3a]",
  style: { width: e(28), height: e(28) },
} as const;

const KIND_ICON = {
  file: (
    <svg {...strokeIcon}>
      <path d="M4.2 13.6 12.4 5.3a6.7 6.7 0 0 1 9.5 9.5l-8.6 8.6a4.8 4.8 0 0 1-6.8-6.8l8.4-8.4a2.75 2.75 0 0 1 3.9 3.9L11 19.9" />
    </svg>
  ),
  link: (
    <svg {...strokeIcon}>
      {/* Two rings, each cut where it goes under the other. */}
      <>
        <ellipse
          cx={9.8}
          cy={14}
          rx={8.6}
          ry={6.9}
          transform="rotate(-40 9.8 14)"
          pathLength={100}
          strokeDasharray="74 26"
          strokeDashoffset={-41}
        />
        <ellipse
          cx={18.2}
          cy={14}
          rx={8.6}
          ry={6.9}
          transform="rotate(-40 18.2 14)"
          pathLength={100}
          strokeDasharray="74 26"
          strokeDashoffset={-91}
        />
      </>
    </svg>
  ),
  media: (
    <svg {...strokeIcon}>
      <rect x={2.9} y={2.9} width={22.2} height={22.2} rx={5.4} />
      <path
        d="M2.9 14.6c3.4-1 6 .2 8.3 2.6 1.3 1.4 2.3 2.7 3.5 2.3 1.5-.5 3-3.7 5.4-3.9 1.9-.1 3.5 .6 5 1.8v2.3a5.4 5.4 0 0 1-5.4 5.4H8.3a5.4 5.4 0 0 1-5.4-5.4Z"
        fill="currentColor"
      />
      <circle cx={18.4} cy={9.4} r={2} fill="currentColor" stroke="none" />
    </svg>
  ),
};

function Details({ item }: { item: Attachment }) {
  const link = item.kind === "link";
  return (
    <>
      {KIND_ICON[item.kind === "media" ? "media" : link ? "link" : "file"]}
      <span
        className="min-w-0 flex-1 truncate"
        style={{
          marginLeft: e(8.6),
          letterSpacing: "0.012em",
          lineHeight: 1.4,
          fontWeight: 430,
          fontOpticalSizing: "none",
        }}
        title={item.name}
      >
        {item.name}
      </span>
      <span
        className="shrink-0 text-center"
        style={{ width: e(80), letterSpacing: "0.012em", fontWeight: 430 }}
      >
        {item.detail}
      </span>
      <a
        href={item.src ?? "#"}
        {...(link ? { target: "_blank", rel: "noreferrer" } : { download: item.name })}
        aria-label={`${link ? "Open" : "Download"} ${item.name}`}
        className="group/go relative ml-[0.4em] grid shrink-0 place-items-center rounded-[0.4em] text-[#3a3a3a] outline-offset-2 before:absolute before:-inset-2 focus-visible:outline-2 focus-visible:outline-[#444]"
      >
        {link ? (
          <svg {...strokeIcon}>
            <path d="M12.6 3.1H8.5A5.4 5.4 0 0 0 3.1 8.5V19.5A5.4 5.4 0 0 0 8.5 24.9H19.5A5.4 5.4 0 0 0 24.9 19.5V16.8" />
            <path
              d="M11 17.5V15.3A6 6 0 0 1 17 9.3H25M20.3 4.2 25.3 9.3 20.3 14.3"
              className="transition-transform duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover/go:translate-x-[1.5px] group-hover/go:-translate-y-[1.5px]"
            />
          </svg>
        ) : (
          <svg {...strokeIcon}>
            <path d="M3.7 17.3V20.3A3.9 3.9 0 0 0 7.6 24.2H20.4A3.9 3.9 0 0 0 24.3 20.3V17.3" />
            <path
              d="M14 3.8V18.5M8.9 13.5 14 18.6 19.1 13.5"
              className="transition-transform duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover/go:translate-y-[1.8px]"
            />
          </svg>
        )}
      </a>
    </>
  );
}

function Cross({
  size: units,
  stroke,
  className,
}: {
  size: number;
  stroke: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${units} ${units}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      className={className}
      style={{ width: e(units), height: e(units) }}
    >
      <path
        d={`M${stroke / 2} ${stroke / 2} ${units - stroke / 2} ${units - stroke / 2}M${units - stroke / 2} ${stroke / 2} ${stroke / 2} ${units - stroke / 2}`}
      />
    </svg>
  );
}

/* ── Voice ─────────────────────────────────────────────────────────────── */

const WAVE = [
  5, 19, 19, 33, 9, 20, 27, 33, 19, 13, 33, 27, 33, 24, 19, 9, 19, 19, 12, 9, 5, 27, 33, 23, 19, 19,
  9, 5,
];

/** Plays its source, and keeps its own time when it has none. */
function Voice({ item }: { item: Attachment }) {
  const [playing, setPlaying] = React.useState(false);
  const [time, setTime] = React.useState(item.position ?? 0);
  const [length, setLength] = React.useState(item.duration ?? 0);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const silent = !item.src;

  React.useEffect(() => {
    if (!playing || !silent) return;
    const timer = window.setInterval(() => {
      setTime((now) => {
        if (now + 0.1 < length) return now + 0.1;
        setPlaying(false);
        return 0;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing, silent, length]);

  const toggle = () => {
    const audio = audioRef.current;
    if (audio && !silent) {
      if (playing) audio.pause();
      else void audio.play().catch(() => setPlaying(false));
      return;
    }
    setPlaying(!playing);
  };
  const seek = (next: number) => {
    setTime(next);
    if (audioRef.current) audioRef.current.currentTime = next;
  };

  /* The drawing has 8 of 28 bars lit at 0:12 of 1:23, so the dark part leads
     the clock a little at the start and meets it at the end. */
  const share = length > 0 ? time / length : 0;
  const lit = Math.round(share ** 0.65 * WAVE.length);
  const time20 = { fontWeight: 430, letterSpacing: "-0.005em", fontVariantNumeric: "tabular-nums" };

  return (
    <>
      {!silent && (
        <audio
          ref={audioRef}
          src={item.src}
          preload="metadata"
          onLoadedMetadata={(event) => {
            const { duration } = event.currentTarget;
            if (Number.isFinite(duration)) setLength(duration);
          }}
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setTime(0)}
        />
      )}
      <svg {...strokeIcon}>
        <path d="M4.7 13.2V14.2A9.3 9.3 0 0 0 23.3 14.2V13.2M14 23.7V26" strokeWidth={1.7} />
        <rect x={7.9} y={3.2} width={12.2} height={17} rx={6.1} fill="currentColor" stroke="none" />
        <path d="M11.3 9.2H16.7M12.2 12.7H15.8" stroke="#fff" strokeWidth={1.6} />
      </svg>
      <span
        className="shrink-0 whitespace-nowrap text-center"
        style={{ minWidth: e(48), marginLeft: e(24), ...time20 }}
      >
        {clock(time)}
      </span>
      <span
        className="relative flex min-w-0 flex-1 items-center justify-between rounded-[0.3em] has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-[#444]"
        style={{ height: e(40), marginInline: `${e(24.5)} ${e(28)}` }}
      >
        {WAVE.map((height, index) => (
          <span
            key={index}
            aria-hidden
            className={cn(
              "origin-center rounded-full transition-[background-color,transform] duration-[var(--k-dur-2)]",
              index < lit ? "bg-[#444]" : "bg-[#b0b0b0]",
              playing && index === lit - 1 && "scale-y-[1.25]",
            )}
            style={{ width: e(4), height: e(height) }}
          />
        ))}
        <input
          type="range"
          aria-label={`Position in ${item.name}`}
          aria-valuetext={`${clock(time)} of ${clock(length)}`}
          min={0}
          max={length || 1}
          step={1}
          value={Math.min(time, length || 1)}
          onChange={(event) => seek(Number(event.currentTarget.value))}
          className="absolute inset-0 m-0 size-full cursor-pointer opacity-0"
        />
      </span>
      <span
        className="shrink-0 whitespace-nowrap text-center"
        style={{ minWidth: e(41), marginRight: e(3), ...time20 }}
      >
        {clock(length)}
      </span>
      <button
        type="button"
        aria-label={`${playing ? "Pause" : "Play"} ${item.name}`}
        onClick={toggle}
        className="grid shrink-0 cursor-pointer place-items-center rounded-full bg-[#444] text-white outline-offset-2 transition-colors duration-[var(--k-dur-1)] hover:bg-[#222] focus-visible:outline-2 focus-visible:outline-[#444]"
        style={{ width: e(44.5), height: e(44.5), marginLeft: e(31), marginRight: e(5.5) }}
      >
        <svg aria-hidden viewBox="0 0 44 44" fill="currentColor" className="size-full">
          {playing ? (
            <path d="M16 14.5h3.8v15H16zM24.2 14.5H28v15h-3.8z" />
          ) : (
            <path
              d="M16.6 15.4v13.2a1 1 0 0 0 1.5.9l11.6-6.6a1 1 0 0 0 0-1.8L18.1 14.5a1 1 0 0 0-1.5.9Z"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          )}
        </svg>
      </button>
    </>
  );
}
