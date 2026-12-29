"use client";

import * as React from "react";
import gsap from "gsap";
import {
  canMove,
  INNER_OUTLINE,
  INSET,
  OUTLINE,
  SIZE,
  TRAVEL,
  u,
  useWidgetMotion,
  WidgetFrame,
  WidgetSurface,
  type WidgetMotion,
} from "@/lib/widget";

/* A delivery, as the box itself: three stops along the top, and the parcel
 * filling the rest of the card.
 *
 * The current stop is a pill with the news in it; the others are discs. Press
 * a disc and the pill travels to it, and the box acts out that stop: taped up,
 * driven through, set down. Everything on the box is drawn flat and laid onto
 * its face by a matrix, so the artwork can be changed without redrawing it in
 * perspective. */

export type ParcelStage = "packed" | "transit" | "delivered";

const STAGES: ParcelStage[] = ["packed", "transit", "delivered"];
const NAMES: Record<ParcelStage, string> = {
  packed: "Packed",
  transit: "In transit",
  delivered: "Arrived",
};

/* ── The box ───────────────────────────────────────────────────────────── */

/** Unit vectors of the three visible faces, at 30°. */
const FACE = {
  left: "0.866 0.5 0 1",
  right: "0.866 -0.5 0 1",
  top: "0.866 -0.5 0.866 0.5",
} as const;
const onFace = (face: keyof typeof FACE, x: number, y: number) =>
  `matrix(${FACE[face]} ${x} ${y})`;

/** The tape runs from the far edge, over the near one, and down the side. */
const TAPE = {
  far: [298.7, 187.7, 322.8, 201.6],
  near: [120, 290.9, 143.3, 304.4],
  drop: 31.2,
  /** Share of the run spent on the top face. */
  over: 0.85,
};

function tapePoints(progress: number): [top: string, side: string] {
  const { far, near, drop, over } = TAPE;
  const along = Math.min(1, progress / over);
  const down = Math.max(0, (progress - over) / (1 - over)) * drop;
  const [x1, y1, x2, y2] = near.map((end, i) => far[i] + (end - far[i]) * along);
  const [a, b, c, d] = near;
  return [
    `${far[0]},${far[1]} ${far[2]},${far[3]} ${x2},${y2} ${x1},${y1}`,
    `${a},${b} ${c},${d} ${c},${d + down} ${a},${b + down}`,
  ];
}
const [TAPE_TOP, TAPE_SIDE] = tapePoints(1);

/** Rolls the tape on from the far edge. */
function unroll(root: Element): gsap.core.Tween {
  const state = { progress: 0 };
  const [top, side] = root.querySelectorAll("[data-tape]");
  const draw = () => {
    const points = tapePoints(state.progress);
    top.setAttribute("points", points[0]);
    side.setAttribute("points", points[1]);
  };
  return gsap.to(state, { progress: 1, duration: 0.8, ease: TRAVEL, onStart: draw, onUpdate: draw });
}

/** The box comes in along its own axis, from behind the far edge. */
const arrive = (root: Element) =>
  gsap.fromTo(
    root.querySelector("[data-box]"),
    { x: 420, y: -242.5 },
    { x: 0, y: 0, duration: 0.9, ease: TRAVEL },
  );

const PLAY: Record<ParcelStage, (root: Element) => gsap.core.Animation> = {
  packed: unroll,
  transit: (root) => {
    const box = root.querySelector("[data-box]");
    return gsap
      .timeline()
      .to(box, { x: 450, duration: 0.5, ease: "power2.in" })
      .fromTo(
        box,
        { x: -450 },
        { x: 0, duration: 0.64, ease: "power2.out", immediateRender: false },
      );
  },
  delivered: arrive,
};

function buildMotion(root: HTMLElement): WidgetMotion {
  const tape = unroll(root);
  root.querySelectorAll("[data-tape]").forEach((part, index) => {
    part.setAttribute("points", tapePoints(0)[index]);
  });

  const intro = gsap
    .timeline({ defaults: { ease: TRAVEL } })
    .add(arrive(root), 0)
    .fromTo(
      "[data-stops]",
      { clipPath: "inset(0% 50% 0% 50% round 99em)" },
      { clipPath: "inset(0% 0% 0% 0% round 99em)", duration: 0.8, clearProps: "clipPath" },
      0.15,
    )
    .add(tape, 0.75)
    // Stuck on, not faded in.
    .from("[data-stuck]", { opacity: 0, duration: 0.01, stagger: 0.12, ease: "none" }, 0.95)
    .from("[data-line]", { attr: { width: 0 }, duration: 0.32, stagger: 0.06 }, 1.45);

  /* The road goes past the truck: its speed lines are fed through. */
  const idle = gsap
    .timeline({ repeat: -1, repeatDelay: 1.2 })
    .fromTo(
      "[data-speed]",
      { strokeDashoffset: 0 },
      { strokeDashoffset: 1, duration: 0.4, stagger: 0.08, ease: "power1.in" },
      0.4,
    )
    .fromTo(
      "[data-speed]",
      { strokeDashoffset: -1 },
      { strokeDashoffset: 0, duration: 0.4, stagger: 0.08, ease: "power1.out", immediateRender: false },
      0.9,
    )
    .to("[data-truck]", { y: -1, duration: 0.09, yoyo: true, repeat: 7, ease: "none" }, 0.4);

  /* Pointing at the box scans it. */
  const box = root.querySelector("[data-box]");
  const scan = gsap
    .timeline({ paused: true })
    .set("[data-scan]", { opacity: 1 })
    .fromTo("[data-scan]", { x: 0 }, { x: 47, duration: 0.64, ease: "none" }, 0)
    .set("[data-scan]", { opacity: 0 })
    .to("[data-up]", { y: -5, duration: 0.2, stagger: 0.08, yoyo: true, repeat: 1, ease: TRAVEL }, 0);
  const start = () => {
    if (!scan.isActive()) scan.restart();
  };
  box?.addEventListener("pointerenter", start);

  return {
    intro,
    idle,
    cleanup: () => {
      box?.removeEventListener("pointerenter", start);
      // Set by hand above, so put back by hand.
      root.querySelectorAll("[data-tape]").forEach((part, index) => {
        part.setAttribute("points", tapePoints(1)[index]);
      });
    },
  };
}

/* ── Stops ─────────────────────────────────────────────────────────────── */

const DISC = 73.5;
const PILL = 227.7;
const GAP = 3.1;

/** Each is drawn on the disc, centred. In the pill the same drawing sits
 *  against the right-hand end. */
const ICONS: Record<ParcelStage, React.ReactNode> = {
  packed: (
    <path d="M36.9 17.6 54.8 27.4V47L36.9 56.6 19.1 47V27.4ZM19.1 27.4 36.9 37.2 54.8 27.4M36.9 37.2V56.6M28 22.5 45.6 32.4V42.4" />
  ),
  transit: (
    <g strokeWidth={2.3}>
      <path data-speed d="M9.7 22.8H43.6" pathLength={1} strokeDasharray="1 1" />
      <path data-speed d="M12.4 29.8H23.1" pathLength={1} strokeDasharray="1 1" />
      <g data-truck>
        <path d="M43.2 22.8Q44.6 22.8 44.6 24.2V49.6M14.8 35V49.6H21M33.8 49.6H44.6M44.6 30.2H57.2Q58.8 30.2 59.4 31.6L63.4 40V48Q63.4 49.6 61.8 49.6H57.4" />
        <circle cx={27.4} cy={49.4} r={5.3} />
        <circle cx={51} cy={49.4} r={5.3} />
      </g>
    </g>
  ),
  delivered: (
    <path d="M17 38.3 36.9 19 56.8 38.3M20.6 35.2V52.6M53.3 35.2V52.6M15.6 52.6H58.2M32 52.6V41.2H41.7V52.6" />
  ),
};

/** DHL, on a 24-unit square. A third-party mark: pass your own `carrier`. */
export function DhlMark() {
  return (
    <path
      fill="#d40511"
      d="M4.22 10.303l-.767 1.043h4.18c.21 0 .208.078.105.218-.105.142-.28.39-.386.534-.054.073-.154.207.171.207h1.71l.505-.69c.314-.426.028-1.312-1.095-1.312H4.22zm7.204 0L9.949 12.305h5.39l1.473-2.002H14.61l-.843 1.146h-.985l.846-1.146h-2.203zm6.105 0l-1.474 2.002h2.334l1.472-2.002H17.53zm-12.845 1.3l-1.54 2.094h3.754c1.24 0 1.932-.844 2.145-1.136h-2.56c-.326 0-.226-.133-.172-.207.107-.143.283-.388.388-.53.104-.14.107-.22-.105-.22h-1.91zM0 12.562v.242h3.398l.176-.242H0zm9.762 0l-.836 1.136h2.203l.836-1.136H9.762zm3.185 0l-.836 1.136h2.203l.836-1.136h-2.203zm2.918 0s-.159.22-.238.326c-.276.374-.033.81.87.81h3.538l.834-1.136h-5.004zm5.408 0l-.177.242H24v-.242h-2.727zM0 13.01v.24h3.068l.178-.24H0zm20.943 0l-.175.24H24v-.24h-3.057zM0 13.457v.24h2.74l.176-.24H0zm20.615 0l-.177.24H24v-.24h-3.385z"
    />
  );
}

/* ── Component ─────────────────────────────────────────────────────────── */

export interface ParcelWidgetProps
  extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  /** Where the parcel is. */
  stage?: ParcelStage;
  /** What the pill says at each stop. */
  status?: Partial<Record<ParcelStage, string>>;
  /** SVG for the two stickers, drawn on a 24-unit square. */
  carrier?: React.ReactNode;
  /** Sticker colour. */
  carrierColor?: string;
  /** Called when a stop is pressed. The widget moves there by itself. */
  onStageChange?: (stage: ParcelStage) => void;
  /** Set false for the still frame. */
  animated?: boolean;
}

const SANS = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';

export function ParcelWidget({
  stage = "transit",
  status,
  carrier = <DhlMark />,
  carrierColor = "#ffcc00",
  onStageChange,
  animated = true,
  ...props
}: ParcelWidgetProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const playing = React.useRef<gsap.core.Animation>(null);
  const [viewed, setViewed] = React.useState(stage);
  const [lastStage, setLastStage] = React.useState(stage);
  if (stage !== lastStage) {
    // The parcel moved on: follow it, whatever stop was being looked at.
    setLastStage(stage);
    setViewed(stage);
  }

  useWidgetMotion(rootRef, animated, buildMotion);

  const acted = React.useRef(viewed);
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || acted.current === viewed) return;
    acted.current = viewed;
    if (!canMove(animated)) return;
    // Finish the last one first, so the box is never left part-way.
    playing.current?.progress(1).kill();
    playing.current = PLAY[viewed](root);
  }, [viewed, animated]);
  React.useEffect(() => () => void playing.current?.kill(), []);

  const clipId = React.useId();

  return (
    <WidgetFrame rootRef={rootRef} animated={animated} aria-label="Parcel" {...props}>
      <WidgetSurface className="bg-white text-[#1f1f1f]">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`Parcel, ${NAMES[stage].toLowerCase()}`}
          className="absolute inset-0 size-full"
        >
          <clipPath id={clipId}>
            <path d={INNER_OUTLINE} transform={`translate(${INSET} ${INSET})`} />
          </clipPath>
          <path d={OUTLINE} fill="none" stroke="#e3e3e3" strokeWidth={1.4} />
          <path
            d={INNER_OUTLINE}
            transform={`translate(${INSET} ${INSET})`}
            fill="#fcfcfc"
            stroke="#ededed"
            strokeWidth={1.4}
          />

          <g clipPath={`url(#${clipId})`}>
            <g data-box>
              {/* The sides run on below the card, for when the box is moving. */}
              <path d="M224.9 145.4 404.1 248.8 224.9 352.3 45.7 248.8Z" fill="#fed699" />
              <path d="M45.7 248.8 224.9 352.3V700H45.7Z" fill="#ffcc80" />
              <path d="M404.1 248.8 224.9 352.3V700H404.1Z" fill="#d9ad6e" />

              <polygon data-tape points={TAPE_TOP} fill="#fff" />
              <polygon data-tape points={TAPE_SIDE} fill="#fff" />

              <g data-stuck transform={onFace("left", 77.1, 303.3)}>
                <Sticker radius={22.5} color={carrierColor} mark={1.44}>
                  {carrier}
                </Sticker>
              </g>
              <g data-stuck transform={onFace("top", 220.2, 304.8)}>
                <Sticker radius={31.6} color={carrierColor} mark={2.18}>
                  {carrier}
                </Sticker>
              </g>

              {/* This way up. */}
              <g
                data-stuck
                transform={onFace("left", 95, 334.6)}
                fill="none"
                stroke="#0d0602"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width={65.8} height={66.4} rx={10.5} />
                <path data-up d="M24.4 43V19.4M18.1 26.2 24 19.2 30.9 26.2" />
                <path data-up d="M41.8 43V19.4M35.5 26.2 41.4 19.2 48.3 26.2" />
                <path d="M15.6 48.4H50.4" />
              </g>

              {/* The address. */}
              <g data-stuck transform={onFace("right", 242, 360.4)}>
                <rect width={83} height={48.2} fill="#fff" />
                {[45.4, 54, 65.4, 39.6].map((width, line) => (
                  <rect
                    key={line}
                    data-line
                    x={8.9}
                    y={8.7 + line * 8.6}
                    width={width}
                    height={5.4}
                    fill="#000"
                  />
                ))}
              </g>

              <g data-stuck transform={onFace("right", 350.2, 298.9)}>
                {[
                  [0, 3.3],
                  [5.8, 8.8],
                  [17.2, 3.4],
                  [23, 11.6],
                  [37.2, 2.9],
                  [42.8, 3.5],
                ].map(([x, width]) => (
                  <rect key={x} x={x} width={width} height={28.8} fill="#000" />
                ))}
                <rect data-scan x={-1} y={-4} width={1.6} height={36.8} fill="#ff2a1f" opacity={0} />
              </g>
            </g>
          </g>
        </svg>

        <div
          data-stops
          className="absolute flex"
          style={{ left: u(34.2), top: u(34.2), gap: u(GAP), height: u(DISC) }}
        >
          {STAGES.map((stop) => {
            const active = stop === viewed;
            return (
              <button
                key={stop}
                type="button"
                aria-pressed={active}
                aria-label={active ? undefined : NAMES[stop]}
                onClick={() => {
                  if (active) return;
                  setViewed(stop);
                  onStageChange?.(stop);
                }}
                className={`relative h-full shrink-0 cursor-pointer overflow-hidden rounded-full outline-offset-2 transition-[width,background-color,color] duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)] focus-visible:outline-2 focus-visible:outline-[#1f1f1f] ${
                  active
                    ? "bg-[#202020] text-white"
                    : "bg-[#d0d0d0] text-[#6e6e6e] hover:bg-[#c2c2c2] hover:text-[#3d3d3d]"
                }`}
                style={{ width: u(active ? PILL : DISC) }}
              >
                <span
                  aria-hidden={!active}
                  className={`absolute whitespace-nowrap leading-none transition-[clip-path] duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)] ${
                    active ? "[clip-path:inset(-20%_-5%_-20%_0)]" : "[clip-path:inset(-20%_100%_-20%_0)]"
                  }`}
                  style={{
                    left: u(22.75),
                    top: u(24),
                    fontFamily: SANS,
                    fontSize: u(28.6),
                    fontWeight: 420,
                    letterSpacing: "0.018em",
                  }}
                >
                  {status?.[stop] ?? (stop === "transit" ? "45 min" : NAMES[stop])}
                </span>
                <svg
                  aria-hidden
                  viewBox={`0 0 ${DISC} ${DISC}`}
                  className="absolute top-0 transition-[right] duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)]"
                  style={{ right: u(active ? 14.4 : 0), width: u(DISC), height: u(DISC) }}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <g transform="translate(36.75 36.9) scale(0.973) translate(-36.75 -36.75)">{ICONS[stop]}</g>
                </svg>
              </button>
            );
          })}
        </div>
      </WidgetSurface>
    </WidgetFrame>
  );
}

function Sticker({
  radius,
  color,
  mark,
  children,
}: {
  radius: number;
  color: string;
  /** Scale of the 24-unit mark. */
  mark: number;
  children: React.ReactNode;
}) {
  return (
    <>
      <circle r={radius} fill="#fffbdc" />
      <circle r={radius - 2.6} fill={color} />
      <g transform={`scale(${mark}) translate(-12 -12)`}>{children}</g>
    </>
  );
}
