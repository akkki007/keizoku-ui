"use client";

import * as React from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import {
  canMove,
  TRAVEL,
  useIsomorphicLayoutEffect,
  useWidgetMotion,
  type WidgetMotion,
} from "@/lib/widget";

/* A folder with a picture in it, behind a pane of frosted glass.
 *
 * Point at it and it opens: the pane leans out towards you, the picture comes
 * up, and in an archive the sheet comes up further. The pane is one outline of
 * six corners, so closed and open are the same path with its corners moved,
 * and the glass, its edge and its shadow are all cut from that path.
 *
 * Measured on a drawing 510 units wide. `--u` is the card's own width over
 * that, so everything in it scales together. */

const WIDTH = 510;
const u = (units: number) => `calc(var(--u) * ${units})`;

/** x, y, and how far from the corner its rounding starts. */
type Corner = readonly [x: number, y: number, round: number];

const lerp = (from: number, to: number, by: number) => from + (to - from) * by;

/** A closed outline through the corners, each one rounded. */
function outline(corners: readonly Corner[]): string {
  const f = (n: number) => n.toFixed(2);
  const path = corners.map(([x, y, round], index) => {
    const toward = ([tx, ty]: Corner) => {
      const by = round / Math.hypot(tx - x, ty - y);
      return [lerp(x, tx, by), lerp(y, ty, by)] as const;
    };
    const [ax, ay] = toward(corners.at(index - 1)!);
    const [bx, by] = toward(corners[(index + 1) % corners.length]);
    // The handles stop short of the corner, which is what makes it an arc.
    const h = 0.56;
    return (
      `${index ? "L" : "M"}${f(ax)} ${f(ay)}` +
      `C${f(lerp(ax, x, h))} ${f(lerp(ay, y, h))} ${f(lerp(bx, x, h))} ${f(lerp(by, y, h))} ${f(bx)} ${f(by)}`
    );
  });
  return `${path.join("")}Z`;
}

interface Shape {
  height: number;
  back: readonly Corner[];
  /** The pane at rest, and leaning out. The hinge is its bottom edge. */
  rest: readonly Corner[];
  open: readonly Corner[];
  /** How soft the glass is. */
  blur: number;
  /** Where the words sit: the first letter, and the line they stand on. */
  label: { x: number; y: number };
}

const SHAPES = {
  light: {
    height: 356,
    back: [[29, 47, 28], [268, 47, 15], [322, 0, 15], [481, 0, 28], [481, 356, 28], [29, 356, 28]],
    rest: [[29, 91, 28], [192, 91, 15], [245, 138, 15], [481, 138, 28], [481, 356, 28], [29, 356, 28]],
    open: [[4, 113, 28], [184, 113, 15], [241, 160, 15], [506, 160, 28], [481, 356, 28], [29, 356, 28]],
    blur: 15,
    label: { x: 70, y: 300 },
  },
  dark: {
    height: 384,
    back: [[25, 0, 30], [484, 0, 30], [484, 376, 30], [25, 376, 30]],
    rest: [[-7, 167, 34], [268, 167, 20], [329, 114, 20], [517, 114, 34], [487, 383, 32], [25, 383, 32]],
    open: [[-19, 187, 34], [260, 187, 20], [325, 134, 20], [529, 134, 34], [487, 383, 32], [25, 383, 32]],
    blur: 17,
    label: { x: 349, y: 159 },
  },
  archive: {
    height: 404,
    back: [[8, 46, 28], [200, 46, 15], [262, 97, 15], [501, 97, 28], [478, 398, 28], [31, 398, 28]],
    rest: [[-3, 139, 30], [178, 139, 15], [244, 185, 15], [512, 185, 30], [480, 403.5, 28], [29, 403.5, 28]],
    open: [[-14, 159, 30], [170, 159, 15], [240, 205, 15], [523, 205, 30], [480, 403.5, 28], [29, 403.5, 28]],
    blur: 10,
    label: { x: 37, y: 196 },
  },
} as const satisfies Record<string, Shape>;

/** The sheet of paper in an archive. */
const SHEET = { x: 73, y: 0.5, width: 362, height: 392 };

/** Colours of the two glasses. */
const FINISH = {
  light: {
    ink: "#000",
    meta: "rgb(0 0 0/.55)",
    top: "rgb(255 255 255/.12)",
    foot: "#fff",
    edge: ["rgb(255 255 255/.72)", "rgb(255 255 255/.95)"],
    backEdge: "rgb(255 255 255/.5)",
    /** Down, softness and strength, one after another. */
    shadows: [[5, 27, 0.34], [24, 40, 0.09]],
    backShadow: [2, 16, 0.2],
  },
  dark: {
    ink: "#fff",
    meta: "rgb(255 255 255/.62)",
    top: "rgb(15 15 17/.55)",
    foot: "rgb(15 15 17/.97)",
    edge: ["rgb(255 255 255/.36)", "rgb(255 255 255/.2)"],
    backEdge: "#565a5b",
    shadows: [[15, 13, 0.95]],
    backShadow: [4, 9, 0.45],
  },
} as const;

/* ── Motion ────────────────────────────────────────────────────────────── */

/** How far open each card is, from 0 to 1. It changes every frame, so it lives
 *  outside React. */
interface Pose {
  open: number;
}
const poses = new WeakMap<Element, Pose>();

const paneAt = ({ rest, open }: Shape, by: number) =>
  outline(
    rest.map(([x, y, round], index): Corner => [
      lerp(x, open[index][0], by),
      lerp(y, open[index][1], by),
      round,
    ]),
  );

function draw(root: Element, pose: Pose) {
  const shape = SHAPES[(root as HTMLElement).dataset.folder as keyof typeof SHAPES];
  const d = paneAt(shape, pose.open);
  root.querySelectorAll("[data-pane]").forEach((path) => path.setAttribute("d", d));
}

/** Opens or closes a card. Each part is told only where to end up, so changing
 *  your mind halfway turns it round from wherever it has got to. */
function lean(root: Element, open: boolean, moves: boolean) {
  const pose = poses.get(root);
  if (!pose) return;
  const settle = { ease: open ? "power3.out" : "power3.inOut", overwrite: "auto" } as const;
  const time = (seconds: number) => (moves ? seconds : 0);
  gsap.to(pose, {
    open: open ? 1 : 0,
    duration: time(0.75),
    ...settle,
    onUpdate: () => draw(root, pose),
  });
  const part = (name: string, to: gsap.TweenVars, seconds: number, delay = 0) => {
    const element = root.querySelector(name);
    if (element) gsap.to(element, { ...to, duration: time(seconds), delay: time(delay), ...settle });
  };
  part("[data-back]", { yPercent: open ? -2.4 : 0 }, 0.85);
  part("[data-sheet]", { yPercent: open ? -9 : 0 }, 0.9, open ? 0.04 : 0);
  part("[data-art]", { scale: open ? 1.07 : 1 }, 1.1);
  part("[data-label]", { yPercent: open ? 4 : 0 }, 0.75);
  if (!open) part("[data-art]", { xPercent: 0, yPercent: 0 }, 0.9);
}

function buildMotion(root: HTMLElement): WidgetMotion {
  const pose = poses.get(root);
  const intro = gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .from("[data-stage]", { opacity: 0, y: 28, duration: 0.8, clearProps: "opacity,transform" }, 0)
    .from("[data-words]", { opacity: 0, y: 8, duration: 0.6, clearProps: "opacity,transform" }, 0.5);
  // Not every folder has a sheet, or a button.
  if (root.querySelector("[data-rise]")) intro.from("[data-rise]", { yPercent: 26, duration: 1.1 }, 0.1);
  if (root.querySelector("[data-action]")) {
    intro.from(
      "[data-action]",
      { opacity: 0, scale: 0.7, duration: 0.6, clearProps: "opacity,transform" },
      0.55,
    );
  }
  // It arrives open, and settles.
  if (pose) {
    intro.fromTo(
      pose,
      { open: 1 },
      { open: 0, duration: 1.1, ease: TRAVEL, onUpdate: () => draw(root, pose) },
      0.1,
    );
  }
  return { intro };
}

/* ── Component ─────────────────────────────────────────────────────────── */

export interface FolderCardProps extends Omit<
  React.ComponentPropsWithoutRef<"article">,
  "children" | "title"
> {
  title: string;
  /** A second line, set in mono: a date, or a count. */
  meta?: string;
  /** The picture inside. */
  image: string;
  /** `light` stands closed, `dark` stands ajar, and `archive` has a sheet of
   *  paper in it. */
  variant?: keyof typeof SHAPES;
  /** Makes the whole folder a link. */
  href?: string;
  /** Holds it open. Leave it out and the folder keeps track itself. Pointing
   *  at it opens it either way. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The button in the corner: `FolderAdd`, `FolderMore`, or your own. */
  action?: React.ReactNode;
  /** Set false for no entrance, and to open at once. */
  animated?: boolean;
}

const SANS =
  'var(--font-plus-jakarta-sans, "Plus Jakarta Sans"), ui-sans-serif, system-ui, sans-serif';
const MONO = 'var(--font-space-mono, "Space Mono"), ui-monospace, monospace';

export function FolderCard({
  title,
  meta,
  image,
  variant = "light",
  href,
  open: given,
  onOpenChange,
  action,
  animated = true,
  className,
  ...props
}: FolderCardProps) {
  const id = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [own, setOwn] = React.useState(false);
  const [near, setNear] = React.useState(false);
  const held = given ?? own;
  const open = held || near;

  const shape: Shape = SHAPES[variant];
  const finish = FINISH[variant === "dark" ? "dark" : "light"];
  const back = outline(shape.back);
  const pane = paneAt(shape, 0);
  const paneTop = Math.min(...shape.rest.map((corner) => corner[1]));

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const pose = { open: 0 };
    poses.set(root, pose);
    draw(root, pose);
    return () => {
      gsap.killTweensOf(pose);
      poses.delete(root);
    };
  }, [variant]);
  useWidgetMotion(rootRef, animated, buildMotion);

  const was = React.useRef(false);
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || was.current === open) return;
    was.current = open;
    lean(root, open, canMove(animated));
  }, [open, animated]);

  /** The picture slides a little against the pointer, as if it were deeper. */
  const follow = (event: React.PointerEvent<HTMLElement>) => {
    const root = rootRef.current;
    if (!root || !open || event.pointerType === "touch" || !canMove(animated)) return;
    const box = root.getBoundingClientRect();
    gsap.to(root.querySelector("[data-art]"), {
      xPercent: ((event.clientX - box.left) / box.width - 0.5) * -4,
      yPercent: ((event.clientY - box.top) / box.height - 0.5) * -4,
      duration: 0.9,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  /* The glass is a box a little larger than the drawing, because an open pane
     is wider than the folder. */
  const OVER = 24;
  const box = { left: u(-OVER), top: 0, width: u(WIDTH + OVER * 2), height: u(shape.height) };
  const cut = (name: string, over = 0) => (
    <clipPath id={`${id}${name}`} clipPathUnits="objectBoundingBox">
      <path
        data-pane={over ? "" : undefined}
        d={over ? pane : back}
        transform={`scale(${1 / (WIDTH + over * 2)} ${1 / shape.height}) translate(${over} 0)`}
      />
    </clipPath>
  );
  const drawing = {
    "aria-hidden": true,
    viewBox: `0 0 ${WIDTH} ${shape.height}`,
    className: "pointer-events-none absolute inset-0 size-full overflow-visible",
  } as const;

  /* Lies over the whole folder, under the button in the corner. */
  const cover =
    "absolute inset-0 block size-full cursor-pointer rounded-[calc(var(--u)*28)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current";

  return (
    <article className={cn("@container w-full max-w-[510px]", className)} {...props}>
      <div
        ref={rootRef}
        data-folder={variant}
        className="relative w-full select-none"
        style={
          { "--u": `calc(100cqi / ${WIDTH})`, height: u(shape.height), color: finish.ink } as React.CSSProperties
        }
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") setNear(true);
        }}
        onPointerMove={follow}
        onPointerLeave={() => setNear(false)}
        onFocus={(event) => {
          if (event.target.matches(":focus-visible")) setNear(true);
        }}
        onBlur={() => setNear(false)}
      >
        <svg aria-hidden className="absolute size-0">
          {cut("back")}
          {cut("pane", OVER)}
        </svg>

        <div data-stage className="absolute inset-0">
          <div data-back className="absolute inset-0">
            <svg
              {...drawing}
              style={{ filter: `blur(${u(finish.backShadow[1])})`, opacity: finish.backShadow[2] }}
            >
              <path d={back} transform={`translate(0 ${finish.backShadow[0]})`} />
            </svg>
            <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `url(#${id}back)` }}>
              <div
                data-art
                className="absolute bg-cover bg-center"
                style={{
                  left: u(Math.min(...shape.back.map((corner) => corner[0]))),
                  right: u(WIDTH - Math.max(...shape.back.map((corner) => corner[0]))),
                  top: u(Math.min(...shape.back.map((corner) => corner[1]))),
                  bottom: u(shape.height - Math.max(...shape.back.map((corner) => corner[1]))),
                  backgroundImage: `url(${JSON.stringify(image)})`,
                }}
              />
            </div>
            <svg {...drawing} fill="none" stroke={finish.backEdge} strokeWidth={2}>
              <path d={back} />
            </svg>
          </div>

          {variant === "archive" && (
            /* Cut off along the bottom, so it can come up from inside. */
            <div className="absolute inset-0 [clip-path:inset(-50%_-20%_2%)]">
              <div data-rise className="absolute inset-0">
              <div
                data-sheet
                aria-hidden
                className="absolute bg-white"
                style={{
                  left: u(SHEET.x),
                  top: u(SHEET.y),
                  width: u(SHEET.width),
                  height: u(SHEET.height),
                  borderRadius: u(12),
                  boxShadow: `0 ${u(4)} ${u(22)} rgb(0 0 0 / 0.16)`,
                }}
              />
              </div>
            </div>
          )}

          {finish.shadows.map(([down, soft, strength]) => (
            <svg
              key={down}
              {...drawing}
              style={{ filter: `blur(${u(soft)})`, opacity: strength }}
            >
              <path data-pane d={pane} transform={`translate(0 ${down})`} />
            </svg>
          ))}

          <div
            className="absolute"
            style={{
              ...box,
              clipPath: `url(#${id}pane)`,
              backdropFilter: `blur(${u(shape.blur)})`,
              WebkitBackdropFilter: `blur(${u(shape.blur)})`,
              backgroundImage: `linear-gradient(${finish.top} ${u(paneTop)}, ${finish.foot} ${u(shape.height - 4)})`,
            }}
          />
          <svg {...drawing} fill="none" strokeWidth={2}>
            <linearGradient id={`${id}edge`} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={finish.edge[0]} />
              <stop offset="1" stopColor={finish.edge[1]} />
            </linearGradient>
            <path data-pane d={pane} stroke={`url(#${id}edge)`} />
          </svg>

          <div data-label className="absolute inset-0">
            {/* Set up from the line it stands on. */}
            <div
              data-words
              className="absolute"
              style={{ left: u(shape.label.x - 1.5), top: u(shape.label.y - 22.7), right: u(18) }}
            >
              <h3
                id={`${id}title`}
                className="truncate"
                style={{
                  fontFamily: SANS,
                  fontSize: u(21.3),
                  fontWeight: 450,
                  lineHeight: u(28),
                  margin: 0,
                  color: "inherit",
                }}
              >
                {title}
              </h3>
              {meta && (
                <p
                  className="truncate"
                  style={{
                    fontFamily: MONO,
                    fontSize: u(17.4),
                    lineHeight: u(26),
                    margin: 0,
                    marginTop: u(3.6),
                    color: finish.meta,
                  }}
                >
                  {meta}
                </p>
              )}
            </div>
          </div>

          {href ? (
            <a href={href} aria-labelledby={`${id}title`} className={cover} />
          ) : (
            <button
              type="button"
              aria-labelledby={`${id}title`}
              aria-pressed={held}
              className={cover}
              onClick={() => {
                setOwn(!held);
                // A press closes it even with the pointer still on it.
                if (held) setNear(false);
                onOpenChange?.(!held);
              }}
            />
          )}

          {action && (
            <div
              data-action
              className="absolute"
              style={{
                right: u(variant === "archive" ? 38 : 52),
                bottom: u(variant === "archive" ? 19 : 22),
              }}
            >
              {action}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

type FolderActionProps = Omit<React.ComponentPropsWithoutRef<"button">, "children"> & {
  /** Its accessible name. */
  label: string;
};

const PRESS =
  "group/act grid cursor-pointer place-items-center outline-none transition-[scale,background-color] duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)] hover:scale-[1.05] active:scale-95";

/** The black key with a plus on it. */
export function FolderAdd({ label, className, style, ...props }: FolderActionProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(PRESS, "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black", className)}
      style={{
        width: u(85),
        height: u(85),
        borderRadius: u(28),
        background: "linear-gradient(#1a1a1a,#030303 55%)",
        boxShadow: `inset 0 0 0 ${u(1)} rgb(0 0 0 / .5), inset 0 ${u(3)} ${u(8)} rgb(255 255 255 / .42), inset 0 0 ${u(6)} rgb(255 255 255 / .3)`,
        ...style,
      }}
      {...props}
    >
      <svg
        aria-hidden
        viewBox="0 0 27 27"
        className="transition-transform duration-[var(--k-dur-draw)] ease-[var(--k-ease-travel)] group-hover/act:rotate-90"
        style={{ width: u(27) }}
        stroke="#fff"
        strokeWidth={2.2}
        strokeLinecap="round"
      >
        <path d="M13.5 1.1V25.9M1.1 13.5H25.9" />
      </svg>
    </button>
  );
}

/** Three small squares on a clear key. */
export function FolderMore({ label, className, style, ...props }: FolderActionProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        PRESS,
        "bg-black/[0.11] hover:bg-black/[0.17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
        className,
      )}
      style={{
        width: u(97),
        height: u(61),
        borderRadius: u(14),
        boxShadow: `inset 0 0 0 ${u(1.2)} rgb(0 0 0 / .2)`,
        ...style,
      }}
      {...props}
    >
      <svg
        aria-hidden
        viewBox="0 0 53 16"
        className="overflow-visible"
        style={{ width: u(53) }}
        fill="none"
        stroke="#000"
        strokeWidth={3}
      >
        {[0, 18.3, 36.6].map((x, index) => (
          <rect
            key={x}
            x={x + 1.5}
            y={1.5}
            width={13.4}
            height={13}
            rx={2.6}
            className="transition-transform duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)] group-hover/act:-translate-y-[3px]"
            style={{ transitionDelay: `${index * 50}ms` }}
          />
        ))}
      </svg>
    </button>
  );
}
