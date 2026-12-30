"use client";

import * as React from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import { canMove, RollingText, TRAVEL, u, useIsomorphicLayoutEffect } from "@/lib/widget";

/* Frosted folders, and a tray of files to put away in them.
 *
 * Pick a file up and it grows to the size of a card and trails the pointer.
 * Over a folder, the front tips towards you; let go, and the file drops in
 * behind the glass. When there is nothing left the tray fills up again.
 *
 * Left alone it does this by itself, with a pointer of its own. It stops the
 * moment a real one, or the keyboard, arrives.
 *
 * Drawn on a stage 720 units wide, or 280 in a narrow space, where the folders
 * stand one under another. `--u` is one of those units. */

/* ── What it is given ──────────────────────────────────────────────────── */

export type FolderFile = {
  id: string;
  /** Read out, and printed at the top of a page. */
  name: string;
} & (
  | { kind: "image"; src: string }
  /** A sheet of paper: a line under the name, and a label in the corner. */
  | { kind: "page"; detail?: string; label?: string }
);

export interface FrostFolder {
  id: string;
  name: string;
  /** Under the name: "248 items". */
  detail?: string;
  /** What is already in it. The last one is in front. Two suit it best. */
  files?: FolderFile[];
  icon?: React.ReactNode;
  /** Glass that is white, or dark. */
  tone?: "light" | "dark";
  /** Covers the back of the folder. Without it the back is white. */
  cover?: string;
}

/** A new file, and the folder it goes to when it is pressed, not dragged. */
export type InboxFile = FolderFile & { folder: string };

export interface FrostFoldersProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "children"
> {
  folders: FrostFolder[];
  inbox: InboxFile[];
  /** The name of the tray. */
  inboxLabel?: string;
  inboxIcon?: React.ReactNode;
  /** Called when a file lands in a folder by the visitor's hand. */
  onFile?: (file: InboxFile, folder: FrostFolder) => void;
  /** Shows how it works while nobody is using it. */
  autoplay?: boolean;
  /** Fills the tray again once everything is put away. */
  refill?: boolean;
  /** Set false for no motion at all. */
  animated?: boolean;
}

/* ── Measurements ──────────────────────────────────────────────────────── */

const FOLDER = { width: 199, height: 154, front: 53 };
const BACK =
  "M0 7Q0 0 7 0H69C77 0 79 4 82 8S87.5 12.5 93 12.5H192Q199 12.5 199 19.5V147Q199 154 192 154H7Q0 154 0 147Z";

/** Files in a folder, back to front: a picture is 4 by 3, a page is upright. */
const SIZE = {
  image: { width: 126, height: 95, held: 106 },
  page: { width: 90, height: 114.5, held: 75.5 },
} as const;
const PLACES = {
  image: [{ x: 19, y: 29.5 }, { x: 57, y: 22 }],
  page: [{ x: 25.5, y: 25 }, { x: 84, y: 20 }],
} as const;
/** Where a file that has just been put away stands, and the next, and so on. */
const FILED = { image: [36, 48, 27], page: [54.5, 66, 42] } as const;
const FILED_TOP = 13;
/** How far everything behind it is pushed down to make room. */
const PUSH = 6.5;

const TRAY = { width: 245.5, height: 47.5, items: 117.5, pitch: 41.5, thumb: 38, tall: 28.5 };

const SANS = 'var(--font-manrope, "Manrope"), ui-sans-serif, system-ui, sans-serif';
const MONO = 'var(--font-geist-mono, "Geist Mono"), ui-monospace, monospace';
const ORANGE = "#ff5a1e";
const INK = "#111114";

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/* ── A file ────────────────────────────────────────────────────────────── */

/** The same drawing in the tray, in the hand and in a folder. It fills its box
 *  and scales with it. */
function FileArt({ file, edge }: { file: FolderFile; edge?: string }) {
  if (file.kind === "image") {
    return (
      <span
        className="absolute inset-0 rounded-[inherit] bg-cover bg-center"
        style={{
          backgroundImage: `url(${JSON.stringify(file.src)})`,
          boxShadow: edge && `inset 0 0 0 ${u(0.6)} ${edge}`,
        }}
      />
    );
  }
  const p = (units: number) => `${(units / 90) * 100}cqi`;
  return (
    <span
      className="absolute inset-0 overflow-hidden rounded-[inherit] bg-[#fbfbf9] text-left text-[#111114] [container-type:inline-size]"
      style={{ boxShadow: `inset 0 0 0 ${u(0.5)} rgb(0 0 0 / .06)` }}
    >
      <span
        className="absolute truncate font-semibold"
        style={{ left: p(9), right: p(26), top: p(9), fontSize: p(8.4), lineHeight: p(11), letterSpacing: "-0.02em" }}
      >
        {file.name}
      </span>
      {file.detail && (
        <span
          className="absolute whitespace-nowrap uppercase text-[#a3a3a8]"
          style={{ left: p(9), top: p(20), fontSize: p(4.6), lineHeight: p(6), letterSpacing: "0.1em", fontFamily: MONO }}
        >
          {file.detail}
        </span>
      )}
      {file.label && (
        <span
          className="absolute grid place-items-center uppercase text-white"
          style={{
            right: p(7),
            top: p(7.6),
            width: p(14.6),
            height: p(9.2),
            borderRadius: p(2.4),
            background: ORANGE,
            fontSize: p(4.8),
            letterSpacing: "0.04em",
            fontFamily: MONO,
          }}
        >
          {file.label}
        </span>
      )}
      {[72, 63, 67, 53, 65, 53].map((width, index) => (
        <span
          key={index}
          className="absolute rounded-full bg-[#e6e6e6]"
          style={{ left: p(9), top: p(32 + index * 7.3), width: p(width), height: p(2) }}
        />
      ))}
    </span>
  );
}

/* ── A folder ──────────────────────────────────────────────────────────── */

const TONES = {
  light: {
    ink: INK,
    quiet: "#97979e",
    glass:
      "linear-gradient(rgb(251 251 253 / .5), rgb(251 251 253 / .52) 58%, rgb(250 250 252 / .9) 78%, rgb(250 250 252 / .97))",
    line: "rgb(255 255 255 / .55)",
    edge: undefined,
    tile: "bg-[#131214] text-white",
    sheen: "rgb(255 255 255 / .5)",
  },
  dark: {
    ink: "#fff",
    quiet: "rgb(255 255 255 / .5)",
    glass:
      "linear-gradient(rgb(26 18 20 / .2), rgb(24 12 18 / .34) 55%, rgb(24 12 18 / .7) 82%, rgb(24 12 18 / .74))",
    line: "rgb(255 255 255 / .22)",
    edge: "rgb(255 255 255 / .28)",
    tile: "bg-[#f1f1ef] text-[#19191b]",
    sheen: "rgb(255 255 255 / .28)",
  },
} as const;

/** A file on its way in: where it was when it was let go. */
type Landing = { id: string; from: DOMRect };

function Folder({
  folder,
  filed,
  open,
  leaving,
  badge,
  landing,
  animated,
}: {
  folder: FrostFolder;
  filed: InboxFile[];
  open: boolean;
  /** The files that were put in are being taken out again. */
  leaving: boolean;
  /** How many have just arrived. Nought hides it. */
  badge: number;
  landing: Landing | null;
  animated: boolean;
}) {
  const id = React.useId();
  const ref = React.useRef<HTMLDivElement>(null);
  const tone = TONES[folder.tone ?? "light"];
  const files = (folder.files ?? []).slice(-2);
  const room = leaving ? 0 : Math.min(filed.length, 3);

  /* Open and shut. The back of the folder grows a little while its front tips
     forward, and shutting it goes slightly too far before it settles. */
  const was = React.useRef(false);
  React.useEffect(() => {
    const root = ref.current;
    if (!root || was.current === open) return;
    was.current = open;
    const unit = root.clientWidth / FOLDER.width;
    const to = (name: string, open: gsap.TweenVars, shut: gsap.TweenVars) =>
      gsap.to(root.querySelectorAll(name), {
        ...(was.current ? open : shut),
        duration: canMove(animated) ? (was.current ? 0.45 : 0.62) : 0,
        ease: was.current ? "power3.out" : "back.out(1.9)",
        overwrite: "auto",
      });
    to("[data-body]", { y: -2.5 * unit }, { y: 0 });
    to("[data-back]", { scaleY: 1.028 }, { scaleY: 1 });
    to("[data-pane]", { rotationX: -8.5 }, { rotationX: 0 });
    to("[data-lift]", { y: (index: number) => (index < files.length ? -12 : -7) * unit }, { y: 0 });
  }, [open, animated, files.length]);

  /* The file that was let go carries on from where it was, now behind the
     glass, and the glass catches the light. */
  useIsomorphicLayoutEffect(() => {
    const root = ref.current;
    if (!root || !landing || !canMove(animated)) return;
    const card = root.querySelector<HTMLElement>(`[data-file="${CSS.escape(landing.id)}"]`);
    if (!card) return;
    const here = card.getBoundingClientRect();
    const { from } = landing;
    const drop = gsap.from(card, {
      x: from.left - here.left,
      y: from.top - here.top,
      scale: from.width / here.width,
      transformOrigin: "0 0",
      duration: 0.42,
      ease: "power3.out",
      clearProps: "transform",
    });
    const shine = gsap.fromTo(
      root.querySelector("[data-sheen]"),
      { xPercent: -160, opacity: 1 },
      { xPercent: 420, duration: 0.7, delay: 0.42, ease: "sine.inOut" },
    );
    return () => {
      drop.revert();
      shine.revert();
    };
  }, [landing, animated]);

  /* Out through the bottom. */
  useIsomorphicLayoutEffect(() => {
    const root = ref.current;
    if (!root || !leaving || !canMove(animated)) return;
    const tween = gsap.to(root.querySelectorAll("[data-filed]"), {
      yPercent: 72,
      opacity: 0,
      duration: 0.5,
      ease: "power2.in",
    });
    return () => {
      tween.revert();
    };
  }, [leaving, animated]);

  return (
    <div
      ref={ref}
      data-folder={folder.id}
      role="group"
      aria-label={[folder.name, folder.detail].filter(Boolean).join(", ")}
      className="relative"
      style={{ width: u(FOLDER.width), height: u(FOLDER.height), color: tone.ink }}
    >
      <span
        aria-hidden
        className="absolute rounded-[50%] bg-[#1b2233]"
        style={{ left: u(10), right: u(10), bottom: u(-7), height: u(16), opacity: 0.2, filter: `blur(${u(7)})` }}
      />
      <div data-body className="absolute inset-0">
        <svg
          data-back
          aria-hidden
          viewBox={`0 0 ${FOLDER.width} ${FOLDER.height}`}
          className="absolute inset-0 size-full origin-bottom overflow-visible"
        >
          <path d={BACK} fill={folder.cover ? "#1c0d18" : "#fcfcfb"} />
          {folder.cover && (
            <>
              <clipPath id={id}>
                <path d={BACK} />
              </clipPath>
              <image
                href={folder.cover}
                width={FOLDER.width}
                height={FOLDER.height}
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#${id})`}
              />
            </>
          )}
        </svg>

        <div aria-hidden className="absolute inset-0">
          {files.map((file, index) => {
            // One file alone stands where the front one would.
            const place = PLACES[file.kind][index + 2 - files.length];
            const size = SIZE[file.kind];
            return (
              <div
                key={file.id}
                data-lift
                className="absolute transition-[top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                  left: u(place.x),
                  top: u(place.y + PUSH * room),
                  width: u(size.width),
                  height: u(size.height),
                  borderRadius: u(4.5),
                }}
              >
                <FileArt file={file} edge={tone.edge} />
              </div>
            );
          })}
          {filed.map((file, index) => {
            const size = SIZE[file.kind];
            const over = Math.min(filed.length - 1 - index, 3);
            return (
              <div
                key={file.id}
                data-lift
                className="absolute transition-[top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                  left: u(FILED[file.kind][index % 3]),
                  top: u(FILED_TOP + PUSH * over),
                  width: u(size.width),
                  height: u(size.height),
                }}
              >
                <div data-filed data-file={file.id} className="absolute inset-0" style={{ borderRadius: u(4.5) }}>
                  <FileArt file={file} edge={tone.edge} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Seen from in front of its bottom edge, which is its hinge. */}
        <div
          className="absolute inset-x-0 bottom-0"
          style={{ top: u(FOLDER.front), perspective: u(340), perspectiveOrigin: "50% 100%" }}
        >
          <div
            data-pane
            className="absolute inset-0 origin-bottom overflow-hidden"
            style={{
              borderRadius: u(7),
              backgroundImage: tone.glass,
              backdropFilter: `blur(${u(9)})`,
              WebkitBackdropFilter: `blur(${u(9)})`,
              boxShadow: `inset 0 ${u(0.6)} 0 ${tone.line}${folder.tone === "dark" ? `, inset 0 0 0 ${u(0.5)} rgb(255 255 255 / .1)` : ""}`,
            }}
          >
            <span
              data-sheen
              aria-hidden
              className="absolute -inset-y-1/4 left-0 w-1/4 rotate-[14deg] opacity-0"
              style={{ background: `linear-gradient(90deg,transparent,${tone.sheen},transparent)` }}
            />
            <span
              className="absolute truncate font-medium"
              style={{ left: u(12.8), right: u(40), top: u(60.8), fontSize: u(10.6), lineHeight: u(14), letterSpacing: "-0.015em" }}
            >
              {folder.name}
            </span>
            <span
              className="absolute flex items-center"
              style={{ left: u(12.8), right: u(40), top: u(76.6), height: u(10), gap: u(4.5), fontSize: u(7.2), color: tone.quiet }}
            >
              <span className="truncate">{folder.detail}</span>
              <span
                aria-hidden
                className="shrink-0 rounded-full text-white transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.34,1.5,0.64,1)] motion-reduce:transition-none"
                style={{
                  background: ORANGE,
                  fontSize: u(5.6),
                  lineHeight: u(8.6),
                  paddingInline: u(3.4),
                  fontWeight: 600,
                  opacity: badge ? 1 : 0,
                  translate: badge ? "0 0" : `0 ${u(4)}`,
                  transitionDelay: badge && animated ? "300ms" : "0ms",
                }}
              >
                <Badge count={badge} />
              </span>
            </span>
            {folder.icon && (
              <span
                aria-hidden
                className={cn("absolute grid place-items-center [&_svg]:size-[46%]", tone.tile)}
                style={{ right: u(10.8), bottom: u(11), width: u(21.7), height: u(21.7), borderRadius: u(5.4) }}
              >
                {folder.icon}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Keeps its last number while it fades. */
function Badge({ count }: { count: number }) {
  const [last, setLast] = React.useState(1);
  if (count && count !== last) setLast(count);
  return <>+{count || last}</>;
}

/* ── The whole of it ───────────────────────────────────────────────────── */

/** A file in the hand. Positions are in pixels from the corner of the stage. */
interface Held {
  file: InboxFile;
  /** Where on the file it was taken hold of, from 0 to 1. */
  grip: { x: number; y: number };
  /** Where the pointer was, and how big the file looked in the tray. */
  start: { x: number; y: number; scale: number };
}
interface Follow {
  x: (value: number) => void;
  y: (value: number) => void;
  turn: (value: number) => void;
  last: number;
}

export function FrostFolders({
  folders,
  inbox,
  inboxLabel = "Inbox",
  inboxIcon,
  onFile,
  autoplay = false,
  refill = autoplay,
  animated = true,
  className,
  style,
  ...props
}: FrostFoldersProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const flyerRef = React.useRef<HTMLDivElement>(null);
  const cursorRef = React.useRef<SVGSVGElement>(null);
  const followRef = React.useRef<Follow | null>(null);

  const [held, setHeld] = React.useState<Held | null>(null);
  /** The folder a file is over, or being aimed at from the keyboard. */
  const [aim, setAim] = React.useState<string | null>(null);
  /** Which folder each file went to, in the order they went. */
  const [filed, setFiled] = React.useState<{ file: string; folder: string }[]>([]);
  const [landing, setLanding] = React.useState<(Landing & { folder: string }) | null>(null);
  const [badges, setBadges] = React.useState<Record<string, number>>({});
  const [leaving, setLeaving] = React.useState(false);
  const [showing, setShowing] = React.useState(false);
  const [said, setSaid] = React.useState("");

  const timers = React.useRef(new Set<number>());
  const later = React.useCallback((run: () => void, ms: number) => {
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      run();
    }, ms);
    timers.current.add(timer);
  }, []);
  React.useEffect(() => {
    const all = timers.current;
    return () => {
      all.forEach((timer) => window.clearTimeout(timer));
      all.clear();
    };
  }, []);

  const gone = new Set(leaving ? [] : filed.map((entry) => entry.file));
  const waiting = inbox.filter((file) => !gone.has(file.id) && file.id !== held?.file.id);

  /* ── Picking up, carrying, putting down ── */

  const local = (x: number, y: number) => {
    const box = stageRef.current!.getBoundingClientRect();
    return { x: x - box.left, y: y - box.top };
  };
  const thumbOf = (id: string) =>
    stageRef.current?.querySelector<HTMLElement>(`[data-thumb="${CSS.escape(id)}"]`);
  const folderOf = (id: string) =>
    stageRef.current?.querySelector<HTMLElement>(`[data-folder="${CSS.escape(id)}"]`);

  const grab = (file: InboxFile, clientX: number, clientY: number) => {
    const box = thumbOf(file.id)?.getBoundingClientRect();
    const stage = stageRef.current;
    if (!box || !stage) return;
    const unit = folderOf(folders[0].id)!.clientWidth / FOLDER.width;
    setHeld({
      file,
      grip: {
        x: gsap.utils.clamp(0, 1, (clientX - box.left) / box.width),
        y: gsap.utils.clamp(0, 1, (clientY - box.top) / box.height),
      },
      start: { ...local(clientX, clientY), scale: box.width / (SIZE[file.kind].held * unit) },
    });
  };

  /* It grows out of the tray from wherever it was taken hold of. */
  useIsomorphicLayoutEffect(() => {
    const flyer = flyerRef.current;
    if (!flyer || !held) return;
    const { start, grip } = held;
    const moves = canMove(animated);
    gsap.set(flyer, {
      x: start.x,
      y: start.y,
      xPercent: -grip.x * 100,
      yPercent: -grip.y * 100,
      transformOrigin: `${grip.x * 100}% ${grip.y * 100}%`,
      scale: moves ? start.scale : 1,
    });
    if (moves) gsap.to(flyer, { scale: 1, duration: 0.42, ease: "power3.out" });
    const lag = (duration: number) => ({ duration: moves ? duration : 0.001, ease: "power3.out" });
    followRef.current = {
      x: gsap.quickTo(flyer, "x", lag(0.28)),
      y: gsap.quickTo(flyer, "y", lag(0.28)),
      turn: gsap.quickTo(flyer, "rotation", lag(0.5)),
      last: start.x,
    };
    return () => {
      followRef.current = null;
      gsap.killTweensOf(flyer);
    };
  }, [held, animated]);

  const under = (clientX: number, clientY: number) =>
    folders.find((folder) => {
      const box = folderOf(folder.id)?.getBoundingClientRect();
      return (
        box &&
        clientX > box.left &&
        clientX < box.right &&
        clientY > box.top - 12 &&
        clientY < box.bottom
      );
    })?.id ?? null;

  const carry = (clientX: number, clientY: number) => {
    const follow = followRef.current;
    if (!follow) return;
    const { x, y } = local(clientX, clientY);
    follow.x(x);
    follow.y(y);
    // Leans the way it is going.
    follow.turn(gsap.utils.clamp(-5, 5, (x - follow.last) * 0.45));
    follow.last = x;
    setAim(under(clientX, clientY));
  };

  const putDown = (file: InboxFile, folderId: string, byHand: boolean) => {
    const folder = folders.find((entry) => entry.id === folderId);
    if (!folder) return;
    const from = (flyerRef.current ?? thumbOf(file.id))?.getBoundingClientRect();
    if (from) setLanding({ id: file.id, folder: folderId, from });
    setFiled((now) => [...now, { file: file.id, folder: folderId }]);
    setHeld(null);
    // The folder waits for it to go in before it shuts.
    later(() => setAim(null), 240);
    setBadges((now) => ({ ...now, [folderId]: (now[folderId] ?? 0) + 1 }));
    later(
      () => setBadges((now) => ({ ...now, [folderId]: Math.max(0, (now[folderId] ?? 0) - 1) })),
      3000,
    );
    if (byHand) {
      setSaid(`${file.name} is in ${folder.name}.`);
      onFile?.(file, folder);
    }
  };

  /** Back to the tray, where the others have closed up behind it. */
  const giveBack = () => {
    const flyer = flyerRef.current;
    const stage = stageRef.current;
    setAim(null);
    if (!held || !flyer || !stage || !canMove(animated)) return setHeld(null);
    followRef.current = null;
    const home = thumbOf(held.file.id)?.getBoundingClientRect();
    if (!home) return setHeld(null);
    const to = local(
      home.left + home.width * held.grip.x,
      home.top + home.height * held.grip.y,
    );
    gsap.killTweensOf(flyer);
    gsap.to(flyer, {
      ...to,
      scale: held.start.scale,
      rotation: 0,
      duration: 0.4,
      ease: TRAVEL,
      onComplete: () => setHeld(null),
    });
  };

  /** Everything out of the folders and into the tray. */
  const empty = React.useCallback(() => {
    setBadges({});
    setLanding(null);
    setLeaving(true);
    later(() => {
      setFiled([]);
      setLeaving(false);
    }, 520);
  }, [later]);

  const done = filed.length > 0 && filed.length === inbox.length && !leaving;
  React.useEffect(() => {
    if (!done || !refill || showing) return;
    const timer = window.setTimeout(empty, 2600);
    return () => window.clearTimeout(timer);
  }, [done, refill, showing, empty]);

  /** Pressed, not dragged: it finds its own way. */
  const send = async (file: InboxFile, folderId: string) => {
    const box = thumbOf(file.id)?.getBoundingClientRect();
    const target = folderOf(folderId)?.getBoundingClientRect();
    if (!box || !target || held) return;
    if (!canMove(animated)) return putDown(file, folderId, true);
    grab(file, box.left + box.width / 2, box.top + box.height / 2);
    await wait(120);
    carry(target.left + target.width / 2, target.top + target.height * 0.28);
    setAim(folderId);
    await wait(480);
    if (stageRef.current) putDown(file, folderId, true);
  };

  /* ── By hand ── */

  const press = React.useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const dragged = React.useRef(false);

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || held) return;
    dragged.current = false;
    press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>, file: InboxFile) => {
    const now = press.current;
    if (!now || now.id !== event.pointerId) return;
    if (!now.moved && Math.hypot(event.clientX - now.x, event.clientY - now.y) > 4) {
      now.moved = true;
      dragged.current = true;
      grab(file, now.x, now.y);
    } else if (now.moved) carry(event.clientX, event.clientY);
  };
  const onPointerUp = (event: React.PointerEvent<HTMLButtonElement>, file: InboxFile) => {
    const now = press.current;
    press.current = null;
    if (!now?.moved) return;
    const folder = event.type === "pointerup" ? under(event.clientX, event.clientY) : null;
    if (folder) putDown(file, folder, true);
    else giveBack();
  };

  const onKeyDown = (event: React.KeyboardEvent, file: InboxFile) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step) {
      event.preventDefault();
      const at = folders.findIndex((folder) => folder.id === (aim ?? file.folder));
      const next = folders[(at + (aim ? step : 0) + folders.length) % folders.length];
      setAim(next.id);
      setSaid(`Put it in ${next.name}?`);
    } else if (event.key === "Escape") setAim(null);
  };

  /* A file that has gone cannot keep the focus, so the next one takes it. */
  const focusNext = (file: InboxFile) => {
    const next = waiting.find((entry) => entry.id !== file.id);
    if (next) thumbOf(next.id)?.focus();
  };

  /* ── By itself ── */

  /* The show calls whatever these are at the time, not what they were when it
     started. */
  const acts = React.useRef({ grab, carry, putDown, empty });
  React.useEffect(() => {
    acts.current = { grab, carry, putDown, empty };
  });
  const [taken, setTaken] = React.useState(false);
  const [seen, setSeen] = React.useState(false);

  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !autoplay) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [autoplay]);

  const files = inbox.map((file) => `${file.id}>${file.folder}`).join("|");
  React.useEffect(() => {
    const stage = stageRef.current;
    const cursor = cursorRef.current;
    if (!autoplay || taken || !seen || !stage || !cursor || !canMove(animated)) return;

    /* About three seconds a file, and it ends as it began. */
    const show = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
    const point = { x: 0, y: 0 };
    let carrying = false;
    const place = () => {
      gsap.set(cursor, { x: point.x, y: point.y });
      if (!carrying) return;
      const box = stage.getBoundingClientRect();
      acts.current.carry(point.x + box.left, point.y + box.top);
    };
    /** To a spot worked out on the way, since things move and windows resize. */
    const glide = (at: number, seconds: number, target: () => { x: number; y: number }) =>
      show.call(
        () => {
          const box = stage.getBoundingClientRect();
          const to = target();
          gsap.to(point, {
            x: to.x - box.left,
            y: to.y - box.top,
            duration: seconds,
            ease: "sine.inOut",
            onUpdate: place,
          });
        },
        undefined,
        at,
      );
    const spot = (element: Element | null | undefined, x: number, y: number) => () => {
      const box = (element ?? stage).getBoundingClientRect();
      return { x: box.left + box.width * x, y: box.top + box.height * y };
    };
    const tray = stage.querySelector("[data-tray]");
    const rest = spot(tray, 1.17, 1.4);

    show.call(
      () => {
        setShowing(true);
        const box = stage.getBoundingClientRect();
        const at = rest();
        Object.assign(point, { x: at.x - box.left, y: at.y - box.top });
        place();
      },
      undefined,
      0,
    );
    show.fromTo(cursor, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.02);

    let at = 0.15;
    for (const entry of files.split("|")) {
      const [id, folder] = entry.split(">");
      const file = inbox.find((item) => item.id === id);
      const thumb = stage.querySelector(`[data-thumb="${CSS.escape(id)}"]`);
      const home = stage.querySelector(`[data-folder="${CSS.escape(folder)}"]`);
      if (!file || !home) continue;
      glide(at, 0.6, spot(thumb, 0.55, 0.6));
      show.to(cursor, { scale: 0.86, duration: 0.1, yoyo: true, repeat: 1 }, at + 0.62);
      show.call(
        () => {
          const box = stage.getBoundingClientRect();
          acts.current.grab(file, point.x + box.left, point.y + box.top);
          carrying = true;
        },
        undefined,
        at + 0.7,
      );
      glide(at + 0.85, 1, spot(home, 0.5, 0.22));
      show.call(
        () => {
          carrying = false;
          acts.current.putDown(file, folder, false);
        },
        undefined,
        at + 1.98,
      );
      at += 2.45;
    }
    glide(at - 0.25, 0.7, rest);
    show.call(() => acts.current.empty(), undefined, at + 0.35);
    show.to(cursor, { opacity: 0, duration: 0.3 }, at + 0.6);
    show.to({}, { duration: 0.6 }, at + 0.6);

    return () => {
      show.kill();
      gsap.killTweensOf(point);
      gsap.set(cursor, { opacity: 0 });
      setShowing(false);
      setHeld(null);
      setAim(null);
      // Tidied away before the next show, or the visitor, starts.
      acts.current.empty();
    };
    // `files` stands for the inbox: a new array of the same files changes nothing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, animated, taken, seen, files]);

  /* A real pointer takes over at once, and gives it back a while after it has
     gone. */
  const back = React.useRef(0);
  const take = () => {
    window.clearTimeout(back.current);
    if (autoplay && !taken) setTaken(true);
  };
  const release = () => {
    window.clearTimeout(back.current);
    if (!autoplay) return;
    back.current = window.setTimeout(() => {
      setTaken(false);
      acts.current.empty();
    }, 4000);
  };
  React.useEffect(() => () => window.clearTimeout(back.current), []);

  /* ── Markup ── */

  return (
    <section
      aria-label="Folders"
      className={cn(
        "@container grid w-full place-items-center overflow-hidden bg-[#e6e7eb] bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,#eeeff1,transparent)]",
        className,
      )}
      style={{ fontFamily: SANS, ...style }}
      onPointerEnter={take}
      onPointerMove={take}
      onPointerDown={take}
      onPointerLeave={release}
      onFocus={take}
      onBlur={release}
      {...props}
    >
      <div
        ref={stageRef}
        className="relative w-full select-none [--u:calc(100cqi/280)] @min-[640px]:[--u:calc(min(100cqi,1440px)/720)]"
      >
        <div className="flex flex-col items-center gap-[calc(var(--u)*22)] pb-[calc(var(--u)*30)] pt-[calc(var(--u)*30)] @min-[640px]:gap-[calc(var(--u)*53.5)] @min-[640px]:pb-[calc(var(--u)*97)] @min-[640px]:pt-[calc(var(--u)*98.5)]">
          <div className="flex flex-col flex-wrap items-center justify-center gap-[calc(var(--u)*20)] @min-[640px]:flex-row @min-[640px]:gap-[calc(var(--u)*28)]">
            {folders.map((folder) => (
              <Folder
                key={folder.id}
                folder={folder}
                filed={filed
                  .filter((entry) => entry.folder === folder.id)
                  .flatMap((entry) => inbox.find((file) => file.id === entry.file) ?? [])}
                open={aim === folder.id}
                leaving={leaving}
                badge={badges[folder.id] ?? 0}
                landing={landing?.folder === folder.id ? landing : null}
                animated={animated}
              />
            ))}
          </div>

          <div
            data-tray
            role="group"
            aria-label={inboxLabel}
            className="relative bg-[#f5f6f8]"
            style={{
              width: u(TRAY.width),
              height: u(TRAY.height),
              borderRadius: u(10),
              boxShadow: `0 ${u(7)} ${u(16)} ${u(-6)} rgb(27 34 51 / .16), inset 0 0 0 ${u(0.5)} rgb(255 255 255 / .7)`,
              color: INK,
            }}
          >
            <span
              aria-hidden
              className="absolute grid place-items-center bg-[#131214] text-white [&_svg]:size-[38%]"
              style={{ left: u(11), top: u(11), width: u(25.5), height: u(25.5), borderRadius: u(6.4) }}
            >
              {inboxIcon}
            </span>
            <span
              className="absolute font-medium"
              style={{ left: u(43.6), top: u(13.4), fontSize: u(8.6), lineHeight: u(12), letterSpacing: "-0.015em" }}
            >
              {inboxLabel}
            </span>
            <span
              className="absolute whitespace-nowrap text-[#97979e]"
              style={{ left: u(43.6), top: u(26), fontSize: u(6.9), lineHeight: u(9) }}
            >
              <RollingText text={String(waiting.length)} /> new {waiting.length === 1 ? "file" : "files"}
            </span>

            {inbox.map((file, index) => {
              const here = !gone.has(file.id) && held?.file.id !== file.id;
              // Its place among those still waiting: the rest close up.
              const slot = inbox.slice(0, index).filter((other) => waiting.includes(other)).length;
              return (
                <button
                  key={file.id}
                  type="button"
                  data-thumb={file.id}
                  disabled={gone.has(file.id)}
                  aria-label={`${file.name}, to ${folders.find((folder) => folder.id === (aim ?? file.folder))?.name}`}
                  onPointerDown={onPointerDown}
                  onPointerMove={(event) => onPointerMove(event, file)}
                  onPointerUp={(event) => onPointerUp(event, file)}
                  onPointerCancel={(event) => onPointerUp(event, file)}
                  onKeyDown={(event) => onKeyDown(event, file)}
                  onBlur={() => {
                    if (!held) setAim(null);
                  }}
                  onClick={(event) => {
                    // The click that ends a drag is not a press.
                    const keyboard = event.detail === 0;
                    const ended = dragged.current;
                    dragged.current = false;
                    if (ended && !keyboard) return;
                    void send(file, aim ?? file.folder);
                    if (keyboard) focusNext(file);
                  }}
                  className="group/thumb absolute grid cursor-grab touch-none place-items-center outline-none active:cursor-grabbing disabled:pointer-events-none"
                  style={{
                    left: u(TRAY.items + TRAY.pitch * slot),
                    top: u((TRAY.height - TRAY.tall) / 2),
                    width: u(TRAY.thumb),
                    height: u(TRAY.tall),
                    opacity: here ? 1 : 0,
                    translate: here || held?.file.id === file.id ? "0 0" : `0 ${u(7)}`,
                    // It leaves at once, because it is in your hand by then.
                    transition:
                      here && animated
                        ? `left 450ms cubic-bezier(0.22,1,0.36,1), opacity 350ms ${leaving ? index * 90 : 0}ms, translate 450ms cubic-bezier(0.22,1,0.36,1) ${leaving ? index * 90 : 0}ms`
                        : "none",
                  }}
                >
                  <span
                    className="relative block h-full transition-[scale,translate] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover/thumb:-translate-y-[4%] group-hover/thumb:scale-105 group-focus-visible/thumb:outline-2 group-focus-visible/thumb:outline-offset-2 group-focus-visible/thumb:outline-[#131214]"
                    style={{
                      aspectRatio: `${SIZE[file.kind].width} / ${SIZE[file.kind].height}`,
                      borderRadius: u(1.4),
                    }}
                  >
                    <FileArt file={file} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {held && (
          <div
            ref={flyerRef}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform"
            style={{
              width: u(SIZE[held.file.kind].held),
              aspectRatio: `${SIZE[held.file.kind].width} / ${SIZE[held.file.kind].height}`,
              borderRadius: u(4),
              boxShadow: `0 ${u(8)} ${u(18)} ${u(-4)} rgb(16 22 38 / .32)`,
            }}
          >
            <FileArt file={held.file} edge="rgb(255 255 255 / .16)" />
          </div>
        )}

        {autoplay && (
          <svg
            ref={cursorRef}
            aria-hidden
            viewBox="0 0 12 17"
            className="pointer-events-none absolute left-0 top-0 z-20 origin-top-left overflow-visible opacity-0"
            style={{ width: u(11), filter: "drop-shadow(0 1px 1.5px rgb(0 0 0 / .3))" }}
          >
            <path
              d="M.6.8V13.9L3.7 11 5.9 16.1 8.3 15 6.1 10.1H10.4Z"
              fill="#fff"
              stroke="#1a1a1c"
              strokeWidth={1}
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      <span className="sr-only" role="status">
        {said}
      </span>
    </section>
  );
}
