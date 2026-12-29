"use client";

import * as React from "react";
import gsap from "gsap";
import {
  canMove,
  rollIn,
  RollingText,
  SIZE,
  TRAVEL,
  u,
  useIsomorphicLayoutEffect,
  useWidgetMotion,
  WidgetFrame,
  WidgetSurface,
  WIPE,
  WIPED,
  type WidgetMotion,
} from "@/lib/widget";

/* A streak counter: how many days in a row, and a dot for each of them.
 *
 * The dots fill from the bottom left, a row at a time, so the block rises as
 * the streak grows. Point at a day to wind the count back to it. The next dot
 * is ringed; give the widget `onLog` and that ring becomes the button that
 * fills it. */

const COLUMNS = 11;
const ROWS = 3;
const PITCH = 34.13;
const RADIUS = 17.05;
const FIRST = { x: 54.3, y: 396 };

const ORANGE = "#ff5714";
const DIM = "#4d1a06";

const place = (day: number) => ({
  x: FIRST.x + (day % COLUMNS) * PITCH,
  y: FIRST.y - Math.floor(day / COLUMNS) * PITCH,
});

const MONTH = COLUMNS * ROWS;

function buildMotion(root: HTMLElement): WidgetMotion {
  const dots = root.querySelectorAll("[data-dot]");
  const intro = gsap
    .timeline({ defaults: { ease: TRAVEL } })
    .from("[data-runner]", { x: -46, duration: 0.8 }, 0)
    .fromTo("[data-title]", WIPE, { ...WIPED, duration: 0.64 }, 0.2)
    .add(rollIn(root), 0.1)
    .fromTo("[data-unit]", WIPE, { ...WIPED, duration: 0.64 }, 0.55)
    .from(dots, { attr: { r: 0 }, duration: 0.32, stagger: 0.022 }, 0.35)
    .from("[data-today]", { attr: { r: 0 }, duration: 0.32 }, 0.9)
    .from("[data-ring]", { strokeDashoffset: 1, duration: 0.64, ease: "none" }, 1.2);

  /* Today's ring is drawn again every few seconds: still open, still there. */
  const idle = gsap
    .timeline({ repeat: -1, repeatDelay: 2.4, delay: 1.6 })
    .fromTo(
      "[data-ring]",
      { strokeDashoffset: 0 },
      { strokeDashoffset: -1, duration: 0.64, ease: "none", immediateRender: false },
    )
    .fromTo(
      "[data-ring]",
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 0.64, ease: "none", immediateRender: false },
    );

  /* The runner breaks into a stride while the pointer is on the widget. */
  const swing = { duration: 0.2, ease: "sine.inOut", yoyo: true, repeat: 1 };
  const stride = gsap
    .timeline({ paused: true })
    .to("[data-limb=fore]", { rotation: 26, svgOrigin: "60.3 57.6", ...swing }, 0)
    .to("[data-limb=aft]", { rotation: -26, svgOrigin: "60.3 57.6", ...swing }, 0)
    .to("[data-limb=lead]", { rotation: 30, svgOrigin: "54.9 66.3", ...swing }, 0)
    .to("[data-limb=trail]", { rotation: -24, svgOrigin: "54.9 66.3", ...swing }, 0)
    .to("[data-body]", { y: -1.6, duration: 0.1, ease: "sine.inOut", yoyo: true, repeat: 3 }, 0);
  let running = false;
  // Leaving finishes the stride it is on, so no limb is left in the air.
  stride.eventCallback("onComplete", () => {
    if (running) stride.restart();
  });
  const start = () => {
    running = true;
    if (!stride.isActive()) stride.restart();
  };
  const stop = () => {
    running = false;
  };
  root.addEventListener("pointerenter", start);
  root.addEventListener("pointerleave", stop);

  return {
    intro,
    idle,
    cleanup: () => {
      root.removeEventListener("pointerenter", start);
      root.removeEventListener("pointerleave", stop);
    },
  };
}

export interface RunWidgetProps
  extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  /** What the streak is of. */
  label?: string;
  /** Days so far. A new value rolls in and sends a wave through the dots. */
  streak: number;
  /** Dots drawn, up to 33. */
  goal?: number;
  /** Set beside the number, on two lines. */
  unit?: React.ReactNode;
  /** Makes today's ring a button. Raise `streak` in response. */
  onLog?: () => void;
  /** Set false for the still frame. */
  animated?: boolean;
}

const LABEL = 'var(--font-outfit, "Outfit"), ui-sans-serif, system-ui, sans-serif';
const NUMBER = 'var(--font-rethink-sans, "Rethink Sans"), ui-sans-serif, system-ui, sans-serif';

export function RunWidget({
  label = "Morning run",
  streak,
  goal = MONTH,
  unit = (
    <>
      days
      <br />
      in a row
    </>
  ),
  onLog,
  animated = true,
  ...props
}: RunWidgetProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [preview, setPreview] = React.useState<number | null>(null);
  const total = Math.min(goal, MONTH);
  const shown = preview ?? streak;
  const today = streak < total ? place(streak) : null;

  useWidgetMotion(rootRef, animated, buildMotion);

  const lastStreak = React.useRef(streak);
  useIsomorphicLayoutEffect(() => {
    const grew = streak > lastStreak.current;
    lastStreak.current = streak;
    const root = rootRef.current;
    if (!root || !grew || !canMove(animated)) return;
    // From the new dot outwards, one ring of neighbours after another.
    const from = place(streak - 1);
    const wave = gsap.fromTo(
      root.querySelectorAll("[data-dot]"),
      { attr: { r: RADIUS } },
      {
        attr: { r: RADIUS * 0.55 },
        duration: 0.2,
        ease: TRAVEL,
        yoyo: true,
        repeat: 1,
        delay: (day: number) => {
          const { x, y } = place(day);
          return Math.hypot(x - from.x, y - from.y) / 900;
        },
      },
    );
    return () => {
      wave.revert();
    };
  }, [streak, animated]);

  const scrub = (event: React.PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const column = Math.floor(((event.clientX - box.left) / box.width) * COLUMNS);
    const row = ROWS - 1 - Math.floor(((event.clientY - box.top) / box.height) * ROWS);
    const day = row * COLUMNS + column + 1;
    const inside = column >= 0 && column < COLUMNS && row >= 0 && row < ROWS;
    setPreview(inside && day <= streak ? day : null);
  };

  const ring = today && (
    <svg viewBox="-18 -18 36 36" className="absolute inset-0 size-full overflow-visible">
      <circle
        data-today
        r={16.6}
        fill={DIM}
        className="transition-[fill] duration-[var(--k-dur-2)] group-hover/today:fill-[#ff5714] group-active/today:fill-[#ff8a57]"
      />
      <circle
        data-ring
        r={16.6}
        fill="none"
        stroke={ORANGE}
        strokeWidth={1.15}
        pathLength={1}
        strokeDasharray="1 1"
        transform="rotate(-90)"
      />
    </svg>
  );
  const ringBox = today && {
    left: u(today.x - 18),
    top: u(today.y - 18),
    width: u(36),
    height: u(36),
  };

  return (
    <WidgetFrame rootRef={rootRef} animated={animated} aria-label={label} {...props}>
      <WidgetSurface className="bg-black text-white">
        <svg
          aria-hidden
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="absolute inset-0 size-full"
          fill="none"
          stroke="#fff"
          strokeWidth={2.85}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g data-runner>
            <g data-body>
              <circle cx={65.5} cy={52.1} r={3.95} />
              <path d="M60.5 58 54.9 66.3" />
              <path data-limb="aft" d="M60.6 57.9 55.6 54.1 49.3 60.6" />
              <path data-limb="fore" d="M60.3 57.6 66.4 64.8H73.6" />
              <path data-limb="lead" d="M54.9 66.3 62.4 74 58.6 82.5" />
              <path data-limb="trail" d="M53.8 72.2 52 74H45.3" />
            </g>
          </g>
        </svg>

        <div
          data-title
          className="absolute whitespace-nowrap leading-none"
          style={{
            left: u(94.9),
            top: u(46.4),
            fontFamily: LABEL,
            fontSize: u(33.6),
            fontWeight: 390,
            letterSpacing: "-0.003em",
          }}
        >
          {label}
        </div>

        <div
          className="absolute whitespace-nowrap leading-none text-[#ff5714]"
          style={{
            left: u(31.75),
            top: u(137.1),
            fontFamily: NUMBER,
            fontSize: u(162),
            fontWeight: 630,
            letterSpacing: "-0.0325em",
          }}
        >
          <RollingText text={String(shown)} />
        </div>
        <div
          data-unit
          className="absolute whitespace-nowrap"
          style={{
            left: u(239.4),
            top: u(209.8),
            fontFamily: LABEL,
            fontSize: u(33.4),
            fontWeight: 390,
            lineHeight: u(33),
            letterSpacing: "0.0075em",
          }}
        >
          {unit}
        </div>

        <div
          role="img"
          aria-label={`${streak} of ${total} days`}
          onPointerMove={scrub}
          onPointerDown={scrub}
          onPointerLeave={() => setPreview(null)}
          onPointerCancel={() => setPreview(null)}
          className="absolute touch-pan-y"
          style={{
            left: u(FIRST.x - PITCH / 2),
            top: u(FIRST.y - PITCH * (ROWS - 0.5)),
            width: u(PITCH * COLUMNS),
            height: u(PITCH * ROWS),
          }}
        >
          <svg
            viewBox={`${FIRST.x - PITCH / 2} ${FIRST.y - PITCH * (ROWS - 0.5)} ${PITCH * COLUMNS} ${PITCH * ROWS}`}
            className="absolute inset-0 size-full"
          >
            {Array.from({ length: total }, (_, day) => {
              const { x, y } = place(day);
              return (
                <circle
                  key={day}
                  data-dot
                  cx={x.toFixed(2)}
                  cy={y.toFixed(2)}
                  r={RADIUS}
                  className="transition-[fill] duration-[var(--k-dur-1)]"
                  style={{ fill: day < shown ? ORANGE : DIM }}
                />
              );
            })}
          </svg>
        </div>

        {ringBox &&
          (onLog ? (
            <button
              type="button"
              onClick={onLog}
              aria-label={`Log day ${streak + 1}`}
              className="group/today absolute cursor-pointer rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-white"
              style={ringBox}
            >
              {ring}
            </button>
          ) : (
            <span aria-hidden className="pointer-events-none absolute" style={ringBox}>
              {ring}
            </span>
          ))}
      </WidgetSurface>
    </WidgetFrame>
  );
}
