"use client";

import * as React from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { cn } from "@/lib/utils";

gsap.registerPlugin(CustomEase);

/* A square weather readout: current temperature, a one-line outlook, a cloud
 * printed as a halftone, and an hourly strip that scrolls under a fade.
 *
 * Every measurement is written on a 425-unit square and multiplied by one
 * variable, `--u`, which is the widget's own width over 425. The widget is a
 * size container, so it scales as a single object with no breakpoints.
 *
 * The surface is black in both themes. It is an object with its own finish,
 * like the hardware it imitates, not a card that belongs to the page.
 */

/* ── Geometry ──────────────────────────────────────────────────────────── */

const SIZE = 425;

/** Continuous corner: radius 59.4 at ~63% smoothing. A plain border-radius
 *  misses this curve by most of a pixel where it joins the straight. */
const OUTLINE =
  "M328.36 0c34.78 0 52.17 0 65.33 7.06a59.4 59.4 0 0 1 24.26 24.26c7.06 13.15 7.06 30.55 7.06 65.33V328.36c0 34.78 0 52.17-7.06 65.33a59.4 59.4 0 0 1-24.26 24.26c-13.15 7.06-30.55 7.06-65.33 7.06H96.64c-34.78 0-52.17 0-65.33-7.06a59.4 59.4 0 0 1-24.26-24.26c-7.06-13.15-7.06-30.55-7.06-65.33V96.64c0-34.78 0-52.17 7.06-65.33a59.4 59.4 0 0 1 24.26-24.26c13.15-7.06 30.55-7.06 65.33-7.06Z";

/* ── The cloud ─────────────────────────────────────────────────────────── */

/** Dot centres. The screen is very slightly uneven, as a printed one is, so
 *  the positions are listed rather than derived from a pitch. */
const COLUMNS = [
  54.6, 60.0, 65.7, 71.4, 77.1, 82.8, 88.2, 93.9, 99.5, 105.2, 110.9, 116.5, 122.2, 127.9,
  133.6, 139.4, 145.0, 150.8, 156.5, 162.3, 167.9, 173.7, 179.3, 185.0, 190.7, 196.3, 202.0, 207.6,
  213.2, 218.7, 224.3, 229.9, 235.5, 241.1, 246.6, 252.2, 257.7, 263.2, 268.8, 274.4, 279.9, 285.5,
  291.1, 296.7, 302.3, 307.9, 313.4, 319.0, 324.6, 330.2, 335.8, 341.5, 347.1, 352.9, 358.4, 364.1,
  370.1,
];
const ROWS = [
  132.6, 138.0, 143.8, 149.6, 155.1, 160.8, 166.6, 172.2, 177.7, 183.1, 188.8, 194.3, 200.1, 205.7,
  211.2, 216.9, 222.6, 228.4, 234.1, 239.7, 245.3, 251.0, 256.6, 262.3, 267.9, 273.4,
];

/** Dot radius per cell, one character each: an index into TONE_SCALE, times
 *  TONE_STEP. The tone runs from nothing at the left to solid at the right. */
const TONE_SCALE = ".0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
const TONE_STEP = 0.065;
const TONE = [
  "...........................WYXY..........................",
  ".......................8TUXWbdZXZ........................",
  "..................2A.C.WZYaYYTbcaZ.......................",
  "..................EBBCVVacdcbabbaaZQ.....................",
  ".................9DCCVYXbbeefeeaZWZZ.....................",
  "................1ABCNUZZeeegjjidcYeZe....................",
  "............116..FJFSTaYYbffhgfefcgccaebceca.............",
  "............0BIDMLRISOTWddgedcbbcZdbZYZacbbdd............",
  "............G9NENFJIRMORYZbdegfefcgffedeghffhk...........",
  "..........0A8DAFMJQOWPWTaZcafedhdffefdhegggimi...........",
  ".........089ICPGPKROPPWQWWZbcggeiigifjikjlmpmlx..........",
  "..........6D8CBHFHIJMPVUZbdcfehghgihgjknorppmnuqxu-o.....",
  "....2576979AL9MCPEQGKSOOWXdacfhikilknlorxwswtlvrvqwmyk...",
  "..254545667C9BCFGGFJJPKMMUYXZcceifkgjhlkkljmltn-uzwwwog..",
  "..55456698A9IBGEGLJLSMTPVSWYcbbdfeiggigjjijijimtuvzvvmmk.",
  ".255466699BEBEQCPDQINNVNTPaSYTcYaYcbgdhehhffhelimkpnmkmhk",
  ".333333355799D9EBGDIDJHOQUUVWVYXZYccffefcgdbebggkjnimjkmh",
  ".445455586B9I9L9NDPFOFPIQKTORPVRVTVUbYbYWcYVaXcacXbdgehgg",
  "3344344466697B8C9GCHBLJMJOGQEKMPLQPPPUYUUUYWWUUUUWXZcbedd",
  "2344344456869ABAIAOAOEMEODQIFPPHSLWUZUTSPRWOQNSNQPUVbacad",
  ".34434446586H9J9IGDICKFKFJHLQMTMJMVRTSVMLSPOTPVOURSZZZcZd",
  ".344244356586A79ABABFDHDIELLCKGKQPIOPOIMPRLPQOORQQUVVXYY.",
  ".244344457A6F7I8KAKAMHDFLDMENHOHIIQJPJQJJQJKRJSLSMTNTPUU.",
  "..44343455886A8DAD9FCEIFCHDICGDHLHGJJNHKPMKKLKLNMNORPPQ..",
  "...43433455585767797C889C9BBHFJDEFHFHFGFHHGGJHLJJLOLOK...",
  ".....33345654554666687D7E7E8A8A8DACAECGCCEDGGGGGHIGL.....",
];

/** Cells on the left edge of the crown, where a large dot is cut by the
 *  silhouette while a small one behind it is not: [column, row, tone]. */
const CUT_DOTS = [
  [25, 0, 24],
  [26, 0, 32],
  [23, 1, 24],
  [22, 2, 20],
  [21, 3, 22],
  [20, 4, 30],
  [19, 7, 26],
  [19, 8, 20],
];

/** Below this radius a dot fades instead of shrinking, so the faint left edge
 *  stays an even grid rather than breaking into sub-pixel specks. */
const MIN_RADIUS = 0.75;

/** Three lobes on a flat base. */
const CROWN = { x: 211.2, y: 179.7, r: 47.9 };
const LOBES = [CROWN, { x: 279.7, y: 195.5, r: 31.3 }, { x: 329.1, y: 235.3, r: 40.8 }];
const BASE = 276.1;

interface Dot {
  x: number;
  y: number;
  radius: number;
  /** Cut by the silhouette. The loose dots behind the crown are not. */
  clipped: boolean;
}

function dot(column: number, row: number, tone: number, clipped?: boolean): Dot {
  const x = COLUMNS[column];
  const y = ROWS[row];
  const loose =
    x < CROWN.x && y < CROWN.y && Math.hypot(x - CROWN.x, y - CROWN.y) >= CROWN.r;
  return { x, y, radius: tone * TONE_STEP, clipped: clipped ?? !loose };
}

const DOTS: Dot[] = [
  ...TONE.flatMap((line, row) =>
    [...line].flatMap((mark, column) =>
      mark === "." ? [] : [dot(column, row, TONE_SCALE.indexOf(mark))],
    ),
  ),
  ...CUT_DOTS.map(([column, row, tone]) => dot(column, row, tone, true)),
];

function silhouette(): Path2D {
  const path = new Path2D();
  for (const { x, y, r } of LOBES) {
    path.moveTo(x + r, y);
    path.arc(x, y, r, 0, Math.PI * 2);
  }
  path.rect(0, CROWN.y, CROWN.x, BASE - CROWN.y);
  path.rect(CROWN.x, LOBES[1].y, 86, BASE - LOBES[1].y);
  path.rect(272, LOBES[2].y, LOBES[2].x - 272, BASE - LOBES[2].y);
  return path;
}

interface CloudState {
  /** 0 → 1, the print sweeping left to right. */
  reveal: number;
  /** 0 → 1, how much the drifting light moves the tone. At 0 the cloud is
   *  exactly the still frame. */
  drift: number;
  time: number;
  /** Pointer, in widget units, and how strongly it thins the dots. */
  x: number;
  y: number;
  press: number;
}

const STILL: CloudState = { reveal: 1, drift: 0, time: 0, x: 0, y: 0, press: 0 };

/** Share of the reveal spent waiting for the sweep to reach the last dot. */
const SWEEP = 0.7;
const [FIRST_X, LAST_X] = [COLUMNS[0], COLUMNS[COLUMNS.length - 1]];

function radiusAt({ x, y, radius }: Dot, state: CloudState): number {
  let r = radius;
  if (state.drift > 0) {
    const light =
      0.6 * Math.sin(x * 0.045 + y * 0.03 - state.time * 1.1) +
      0.4 * Math.sin(x * 0.02 - y * 0.05 - state.time * 0.6);
    // Scaled by the dot itself, so the faint side moves without popping.
    r += state.drift * light * 0.6 * Math.min(1, radius / 1.5);
  }
  if (state.press > 0) {
    const distance = (x - state.x) ** 2 + (y - state.y) ** 2;
    r *= 1 - 0.75 * state.press * Math.exp(-distance / 1400);
  }
  if (state.reveal < 1) {
    const wait = ((x - FIRST_X) / (LAST_X - FIRST_X)) * SWEEP;
    const p = Math.min(1, Math.max(0, (state.reveal - wait) / (1 - SWEEP)));
    r *= p * p * (3 - 2 * p);
  }
  return Math.max(0, r);
}

function drawCloud(context: CanvasRenderingContext2D, clip: Path2D, state: CloudState) {
  const { canvas } = context;
  const scale = canvas.width / SIZE;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.fillStyle = "#fff";

  for (const clipped of [false, true]) {
    context.save();
    if (clipped) context.clip(clip);
    /* Full dots go into one path, so overlapping ones merge without seams.
       Only the faint ones need a fill, and an alpha, of their own. */
    const solid = new Path2D();
    for (const item of DOTS) {
      if (item.clipped !== clipped) continue;
      const r = radiusAt(item, state);
      if (r <= 0) continue;
      if (r >= MIN_RADIUS) {
        solid.moveTo(item.x + r, item.y);
        solid.arc(item.x, item.y, r, 0, Math.PI * 2);
      } else {
        context.globalAlpha = (r / MIN_RADIUS) ** 2;
        context.beginPath();
        context.arc(item.x, item.y, MIN_RADIUS, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalAlpha = 1;
    context.fill(solid);
    context.restore();
  }
}

/* ── Motion ────────────────────────────────────────────────────────────── */

/** `--k-ease-travel`, as GSAP takes it. The timeline runs longer than the
 *  motion scale's steps, so only the curve is shared. */
const TRAVEL = "keizoku-travel";
CustomEase.create(TRAVEL, "0.65,0,0.35,1");

const findReels = (root: Element) => [...root.querySelectorAll<HTMLElement>("[data-reel]")];

const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Layout effect in the browser, so the start state is set before paint. */
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** Rolls digit reels from their first digit to their resting one. */
function rollReels(reels: HTMLElement[]): gsap.core.Tween {
  return gsap.from(reels, {
    y: (_, reel: HTMLElement) =>
      reel.offsetHeight - (reel.parentElement?.offsetHeight ?? 0),
    duration: 0.9,
    stagger: 0.09,
    ease: TRAVEL,
    clearProps: "transform",
  });
}

/* ── Component ─────────────────────────────────────────────────────────── */

export interface WeatherHour {
  /** Shown as given: "13:00", "1 PM". */
  time: string;
  temperature: number;
}

export interface WeatherWidgetProps
  extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  temperature: number;
  /** The outlook. Wrap the part that matters in `<strong>`. */
  summary: React.ReactNode;
  /** The first three fit; the rest scroll. */
  forecast: WeatherHour[];
  /** What the cloud says, for anyone who cannot see it. */
  condition?: string;
  /** Set false for the still frame: no entrance, no drift, no pointer. */
  animated?: boolean;
}

const MONO = 'var(--font-anonymous-pro, "Anonymous Pro"), ui-monospace, monospace';
const SANS = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';

export function WeatherWidget({
  temperature,
  summary,
  forecast,
  condition = "Cloudy",
  animated = true,
  className,
  ...props
}: WeatherWidgetProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const shownTemperature = React.useRef(temperature);
  const clipId = React.useId();

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!root || !canvas || !context) return;

    const clip = silhouette();
    let state: CloudState = { ...STILL };
    const draw = () => drawCloud(context, clip, state);

    /* The backing store follows the rendered size and the pixel ratio. */
    const fit = () => {
      const size = Math.round(canvas.clientWidth * window.devicePixelRatio);
      if (size === 0 || canvas.width === size) return;
      canvas.width = size;
      canvas.height = size;
      draw();
    };
    const resize = new ResizeObserver(fit);
    resize.observe(canvas);
    fit();
    draw();

    const media = gsap.matchMedia(root);
    if (animated) {
      media.add(MOTION_OK, () => {
        state = { ...STILL, reveal: 0 };
        draw();

        const intro = gsap
          .timeline({ paused: true, defaults: { ease: TRAVEL, duration: 0.64 } })
          .add(rollReels(findReels(root)), 0)
          .from("[data-summary]", { clipPath: "inset(-10% 100% -10% 0%)", duration: 0.8 }, 0.2)
          .to(state, { reveal: 1, duration: 1.6, ease: "none" }, 0.25)
          .to(state, { drift: 1, duration: 2.4, ease: "none" }, 1.85);
        // Each hour brings its rule with it; the last one has none.
        root.querySelectorAll("[data-hour]").forEach((hour, index) => {
          const at = 0.75 + index * 0.08;
          const rule = hour.nextElementSibling;
          if (rule) intro.from(rule, { scaleY: 0 }, at - 0.05);
          intro.from(hour, { clipPath: "inset(-10% 100% -10% 0%)" }, at);
        });

        const tick = (_: number, delta: number) => {
          state.time += delta / 1000;
          draw();
        };

        /* The entrance waits to be seen, and the drift stops when it is not. */
        const visibility = new IntersectionObserver(([entry]) => {
          gsap.ticker.remove(tick);
          if (!entry.isIntersecting) return;
          intro.play();
          gsap.ticker.add(tick);
        });
        visibility.observe(root);

        /* The dots thin out under the pointer, like breath on the cloud. */
        const follow = { duration: 0.5, ease: "power2.out" };
        const moveX = gsap.quickTo(state, "x", follow);
        const moveY = gsap.quickTo(state, "y", follow);
        const press = gsap.quickTo(state, "press", follow);
        const onMove = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          const box = canvas.getBoundingClientRect();
          const x = ((event.clientX - box.left) / box.width) * SIZE;
          const y = ((event.clientY - box.top) / box.height) * SIZE;
          // Arriving from outside, start under the pointer rather than sliding in.
          if (state.press < 0.01) {
            moveX(x, x);
            moveY(y, y);
          } else {
            moveX(x);
            moveY(y);
          }
          press(1);
        };
        const onLeave = () => press(0);
        root.addEventListener("pointermove", onMove);
        root.addEventListener("pointerleave", onLeave);

        return () => {
          gsap.ticker.remove(tick);
          visibility.disconnect();
          root.removeEventListener("pointermove", onMove);
          root.removeEventListener("pointerleave", onLeave);
          gsap.killTweensOf(state);
          state = { ...STILL };
          draw();
        };
      });
    }

    return () => {
      media.revert();
      resize.disconnect();
    };
  }, [animated]);

  /* A new reading rolls only the digits that changed, and does not replay the
     entrance. */
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || shownTemperature.current === temperature) return;
    const before = `${shownTemperature.current}°`;
    const after = `${temperature}°`;
    shownTemperature.current = temperature;
    if (!animated) return;
    const changed = findReels(root).filter((_, index) => before[index] !== after[index]);
    const media = gsap.matchMedia(root);
    media.add(MOTION_OK, () => {
      rollReels(changed);
    });
    return () => media.revert();
  }, [temperature, animated]);

  return (
    <section
      aria-label="Weather"
      className={cn("@container w-full max-w-[425px] text-white", className)}
      {...props}
    >
      <div
        ref={rootRef}
        className="relative aspect-square w-full"
        style={{ "--u": `calc(100cqi / ${SIZE})` } as React.CSSProperties}
      >
        <div
          className="absolute inset-0 overflow-hidden bg-[#020202]"
          style={{ clipPath: `url(#${clipId})` }}
        >
          {/* Not paragraphs: a page that styles `p`, as most prose stylesheets
              do, would otherwise recolour the type. */}
          <div
            className="absolute left-[calc(var(--u)*43)] top-[calc(var(--u)*41.6)] m-0 whitespace-nowrap text-[calc(var(--u)*62)] leading-none tracking-[-0.044em]"
            style={{ fontFamily: MONO }}
          >
            <span className="sr-only">{temperature}°</span>
            <Reels text={`${temperature}°`} />
          </div>

          <div
            data-summary
            className="absolute right-[calc(var(--u)*44)] top-[calc(var(--u)*43.1)] m-0 w-[calc(var(--u)*214)] text-right text-[calc(var(--u)*23.17)] font-[330] leading-[calc(var(--u)*28.1)] tracking-[0.005em] [&_strong]:-mr-[0.025em] [&_strong]:font-[680] [&_strong]:tracking-[0.025em]"
            style={{ fontFamily: SANS }}
          >
            {summary}
          </div>

          <canvas
            ref={canvasRef}
            role="img"
            aria-label={condition}
            className="pointer-events-none absolute inset-0 size-full"
          />

          {/* Focusable, because a region that scrolls has to be reachable
              from the keyboard. */}
          <div
            tabIndex={0}
            role="region"
            aria-label="Hourly forecast"
            className="absolute inset-x-0 bottom-0 top-[calc(var(--u)*293.4)] overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-b-[calc(var(--u)*52)] outline-offset-[-6px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <ol
              className="m-0 flex w-max list-none p-0 pl-[calc(var(--u)*43)] pr-[calc(var(--u)*24)] pt-[calc(var(--u)*24)]"
              style={{ fontFamily: MONO }}
            >
              {forecast.map((hour, index) => (
                <li
                  key={`${index}-${hour.time}`}
                  className="relative m-0 h-[calc(var(--u)*64)] w-[calc(var(--u)*104.7)] shrink-0 whitespace-nowrap p-0"
                >
                  <div data-hour className="text-white">
                    <span className="absolute left-0 top-[calc(var(--u)*0)] text-[calc(var(--u)*24.6)] leading-none tracking-[-0.028em] text-[#969696]">
                      {hour.time}
                    </span>
                    <span className="sr-only">, </span>
                    <span className="absolute left-0 top-[calc(var(--u)*33)] text-[calc(var(--u)*31.4)] leading-none tracking-[-0.04em]">
                      {hour.temperature}°
                    </span>
                  </div>
                  {index < forecast.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute left-[calc(var(--u)*84.3)] top-0 h-full w-[max(1px,var(--u))] origin-top bg-[#3c3c3c]"
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>

          {/* Hours slide out under this. It ends a shade above the surface,
              which is what gives the edge its slight lift. */}
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-0 right-0 top-[calc(var(--u)*293.4)] w-[calc(var(--u)*74.5)] bg-[linear-gradient(to_right,transparent,rgb(3_4_3/0.25)_25%,rgb(6_7_7/0.5)_50%,rgb(9_11_10/0.75)_75%,#0c0e0d)]"
          />
        </div>

        {/* The bezel: a dark outer line and a lighter inner one. Strokes are
            centred on the outline and clipped to it, so half of each shows. */}
        <svg
          aria-hidden
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="pointer-events-none absolute inset-0 size-full"
          fill="none"
        >
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={OUTLINE} transform={`scale(${1 / SIZE})`} />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <path d={OUTLINE} stroke="#444" strokeWidth={5.2} />
            <path d={OUTLINE} stroke="#222" strokeWidth={3} />
          </g>
        </svg>
      </div>
    </section>
  );
}

/** A character per cell. Digits sit at the foot of a short reel of the digits
 *  before them, so at rest the reel needs no transform and the text is laid
 *  out exactly as plain text would be. */
function Reels({ text }: { text: string }) {
  return (
    <span aria-hidden>
      {[...text].map((character, index) => (
        <span
          key={`${index}-${character}`}
          className="relative inline-block [clip-path:inset(0_-0.2em)]"
        >
          <span className="invisible">{character}</span>
          <span data-reel className="absolute bottom-0 left-0 flex flex-col">
            {reel(character).map((step, position) => (
              <span key={position} className="block h-[1em]">
                {step}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

function reel(character: string): string[] {
  if (!/\d/.test(character)) return ["", character];
  const last = Number(character);
  return Array.from({ length: 6 }, (_, step) => String((last + 5 + step) % 10));
}
