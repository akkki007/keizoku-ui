"use client";

import * as React from "react";
import gsap from "gsap";
import {
  canMove,
  TRAVEL,
  u,
  useIsomorphicLayoutEffect,
  useWidgetMotion,
  WidgetFrame,
  WIPE,
  WIPED,
  type WidgetMotion,
} from "@/lib/widget";

/* What is playing, on a disc. The cover is pressed onto it, most of the disc
 * sits above the card, and the rest turns.
 *
 * Point at the disc and it unwinds until the cover is the right way up, and
 * comes forward to meet you. Press it and it opens: the disc grows past the
 * card, its edge squares off, the hub dissolves, and the cover is all there
 * is. Press again and it drifts back. */

const RADIUS = 87.2;
const HUB = 129.8;
/** Degrees a second. */
const SPEED = 110;

/** The disc at its largest. It is drawn at this size and scaled down, so the
 *  artwork is never enlarged. */
const DISC = 552.2;

/** Its three positions: where the middle is, measured from the top of the
 *  card, how big it is, and the shadow it throws from that height. */
const PLACES = {
  rest: { y: -17.8, scale: 0.81, shadow: [7, 65, 0.42] },
  held: { y: -7.6, scale: 0.849, shadow: [11, 84, 0.8] },
  open: { y: 194, scale: 1, shadow: [11, 84, 0.8] },
} as const;

/* Coming forward lands; going back drifts. */
const FORWARD = "cubic-bezier(0.215,0.61,0.355,1)";
const TIMING = {
  rest: "900ms cubic-bezier(0.16,1,0.3,1)",
  held: `450ms ${FORWARD}`,
  open: `600ms ${FORWARD}`,
} as const;

/** Shortest and tallest a bar gets, how long it takes, and where it starts. */
const BARS = [
  [15, 20.5, 1.5, 0.75],
  [9.4, 18.5, 1.7, 0.4],
  [11, 20, 1.6, 0.9],
  [9.4, 20.5, 1.8, 0.4],
  [13, 18, 1.4, 0.7],
] as const;

/* ── Motion ────────────────────────────────────────────────────────────── */

/** The platter. It lives outside React because it changes every frame. */
interface Platter {
  turn: number;
  speed: number;
}
const platters = new WeakMap<Element, Platter>();

function apply(art: Element, platter: Platter) {
  gsap.set(art, { rotation: platter.turn });
}

function hold(art: Element, animated: boolean) {
  const platter = platters.get(art);
  if (!platter) return;
  // Back to upright by whichever way is shorter.
  const upright = Math.round(platter.turn / 360) * 360;
  gsap.to(platter, {
    speed: 0,
    turn: upright,
    duration: canMove(animated) ? 0.5 : 0,
    ease: "power2.out",
    overwrite: true,
    onUpdate: () => apply(art, platter),
  });
}

function release(art: Element) {
  const platter = platters.get(art);
  if (platter) gsap.to(platter, { speed: 1, duration: 0.6, ease: "power1.in", overwrite: true });
}

function buildMotion(root: HTMLElement): WidgetMotion {
  const art = root.querySelector("[data-art]");
  const platter: Platter = { turn: 0, speed: 1 };
  if (art) platters.set(art, platter);

  const intro = gsap
    .timeline({ defaults: { ease: TRAVEL } })
    .from("[data-drop]", { yPercent: -52, duration: 0.9 }, 0)
    .from("[data-bar]", { scaleY: 0, duration: 0.32, stagger: 0.05 }, 0.5)
    .fromTo("[data-line]", WIPE, { ...WIPED, duration: 0.64, stagger: 0.09 }, 0.55);

  /* A bare clock: how far to turn is decided on each tick, so the platter can
     be slowed, held and set going again without touching the timeline. */
  let last = 0;
  const idle = gsap.to(
    {},
    {
      duration: 1,
      repeat: -1,
      onUpdate: () => {
        const now = gsap.ticker.time;
        const passed = Math.min(0.1, now - last);
        last = now;
        if (!art || platter.speed === 0 || root.dataset.playing === "false") return;
        platter.turn += SPEED * platter.speed * passed;
        apply(art, platter);
      },
    },
  );

  return {
    intro,
    idle,
    cleanup: () => {
      if (!art) return;
      gsap.killTweensOf(platter);
      platters.delete(art);
      gsap.set(art, { clearProps: "transform" });
    },
  };
}

/* ── Component ─────────────────────────────────────────────────────────── */

export interface MusicWidgetProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "children" | "title"
> {
  title: string;
  artist: string;
  /** Square artwork. The middle is behind the hub until the cover is open. */
  cover: string;
  /** Prints the artist and the title on the cover. Turn it off for artwork
   *  that already carries them. */
  caption?: boolean;
  /** Length of the track, in seconds. */
  duration: number;
  /** Seconds played. Give it and the widget shows exactly that; leave it out
   *  and the widget keeps its own time. */
  elapsed?: number;
  /** Where the widget's own clock starts. */
  defaultElapsed?: number;
  /** Stops the disc, the bars and the clock. */
  playing?: boolean;
  /** Called as the cover opens and closes. */
  onOpenChange?: (open: boolean) => void;
  /** Set false for the still frame. */
  animated?: boolean;
}

const SANS = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';

const parts = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return { minutes: String(Math.floor(whole / 60)), seconds: String(whole % 60).padStart(2, "0") };
};
const clock = (seconds: number) => {
  const time = parts(seconds);
  return `${time.minutes}:${time.seconds}`;
};

export function MusicWidget({
  title,
  artist,
  cover,
  caption = true,
  duration,
  elapsed,
  defaultElapsed = 0,
  playing = true,
  onOpenChange,
  animated = true,
  ...props
}: MusicWidgetProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const artRef = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  const [near, setNear] = React.useState(false);
  const [own, setOwn] = React.useState(defaultElapsed);

  useWidgetMotion(rootRef, animated, buildMotion);

  const held = near || open;
  React.useEffect(() => {
    const art = artRef.current;
    if (!art) return;
    if (held) hold(art, animated);
    else release(art);
  }, [held, animated]);

  /* The widget's own clock. It waits with the disc. */
  const ticking = elapsed === undefined && playing && animated && !held;
  React.useEffect(() => {
    if (!ticking) return;
    const timer = window.setInterval(
      () => setOwn((time) => (time + 1 > duration ? 0 : time + 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [ticking, duration]);

  const played = Math.min(duration, elapsed ?? own);
  const now = parts(played);
  const place = open ? "open" : near ? "held" : "rest";
  const { y, scale, shadow } = PLACES[place];
  /* Closing under the pointer goes from open to held, and drifts all the same. */
  const [closing, setClosing] = React.useState(false);
  const timing = closing && !open ? TIMING.rest : TIMING[place];
  const move = (...properties: string[]) =>
    animated ? properties.map((property) => `${property} ${timing}`).join(", ") : undefined;

  const text: React.CSSProperties = {
    fontFamily: SANS,
    fontSize: u(20.6),
    lineHeight: u(26),
  };
  const artwork: React.CSSProperties = {
    backgroundImage: `url(${JSON.stringify(cover)})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };

  return (
    <WidgetFrame
      rootRef={rootRef}
      animated={animated}
      aria-label="Now playing"
      data-playing={playing}
      {...props}
    >
      <div
        className="absolute inset-0 overflow-hidden bg-[#d5d3d5] text-black [transform:translateZ(0)]"
        style={{ borderRadius: u(RADIUS) }}
      >
        <div
          aria-hidden
          className="absolute flex items-center"
          style={{ left: u(209.5), top: u(246.3), width: u(31), height: u(22), gap: u(4.1) }}
        >
          {BARS.map(([low, high, seconds, phase], index) => (
            <span key={index} data-bar className="flex h-full items-center">
              <span
                className="block rounded-full bg-[#747276] motion-reduce:animate-none"
                style={
                  {
                    width: u(2.3),
                    height: u(low + (high - low) * phase),
                    "--low": u(low),
                    "--high": u(high),
                    animation: animated
                      ? `keizoku-music-bar ${seconds}s ease-in-out ${-phase * seconds}s infinite alternate`
                      : undefined,
                    animationPlayState: playing ? undefined : "paused",
                  } as React.CSSProperties
                }
              />
            </span>
          ))}
        </div>
        <style href="keizoku-music-widget" precedence="component">
          {"@keyframes keizoku-music-bar{from{height:var(--low)}to{height:var(--high)}}"}
        </style>

        <div
          data-line
          className="absolute inset-x-0 truncate text-center text-[#8a888c]"
          style={{
            ...text,
            left: u(1.1),
            top: u(290.1),
            paddingInline: u(40),
            fontWeight: 450,
            letterSpacing: "-0.015em",
          }}
        >
          {artist}
        </div>
        <div
          data-line
          className="absolute inset-x-0 truncate text-center"
          style={{
            ...text,
            left: u(-1.8),
            top: u(322.4),
            paddingInline: u(40),
            fontWeight: 590,
            letterSpacing: "-0.024em",
          }}
        >
          {title}
        </div>

        <div
          aria-hidden
          className="absolute overflow-hidden rounded-full bg-[#b3b1b4]"
          style={{ left: u(205.1), top: u(353.4), width: u(39.8), height: u(4.6) }}
        >
          <span
            className="absolute inset-0 origin-left rounded-full bg-[#747276] transition-transform duration-1000 ease-linear motion-reduce:transition-none"
            style={{
              transform: `translateX(${duration > 0 ? (played / duration - 1) * 100 : -100}%)`,
            }}
          />
        </div>

        <div
          data-line
          className="absolute inset-x-0 text-center"
          style={{
            ...text,
            left: u(1.7),
            top: u(364.2),
            fontSize: u(21.1),
            fontWeight: 510,
            letterSpacing: "-0.026em",
          }}
        >
          <span className="sr-only">
            {clock(played)} of {clock(duration)}
          </span>
          <span aria-hidden className="inline-flex whitespace-pre">
            <Tick value={now.minutes} animated={animated} />
            <span style={{ marginInline: "0.17em" }}>:</span>
            <Tick value={now.seconds[0]} animated={animated} />
            <Tick value={now.seconds[1]} animated={animated} />
            <span className="text-[#8a888c]">
              {" / "}
              {clock(duration)}
            </span>
          </span>
        </div>

        <div data-drop className="absolute inset-0">
          <div
            className="absolute left-1/2 top-0 motion-reduce:transition-none!"
            style={{ transform: `translateY(${u(y)})`, transition: move("transform") }}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-label={open ? "Close the cover" : `Show the cover of ${title}`}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") setNear(true);
              }}
              onPointerLeave={() => {
                setNear(false);
                setClosing(false);
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) setNear(true);
              }}
              onBlur={() => setNear(false)}
              onClick={() => {
                setOpen(!open);
                setClosing(open);
                onOpenChange?.(!open);
              }}
              className="group/disc absolute block cursor-pointer overflow-hidden outline-none motion-reduce:transition-none!"
              style={{
                left: u(-DISC / 2),
                top: u(-DISC / 2),
                width: u(DISC),
                height: u(DISC),
                transform: `scale(${scale})`,
                borderRadius: open ? u(RADIUS) : "50%",
                boxShadow: `0 ${u(shadow[0])} ${u(shadow[1])} rgb(16 13 20 / ${shadow[2]})`,
                transition: move("transform", "border-radius", "box-shadow"),
              }}
            >
              {/* Upright underneath, for the corners the turning copy leaves
                bare if the cover is opened before the disc has stopped. */}
              <span className="absolute inset-0" style={artwork} />
              <span
                ref={artRef}
                data-art
                className="absolute inset-0 will-change-transform"
                style={artwork}
              >
                {caption && (
                  /* Printed at one size: it undoes the scale of the disc, and
                     keeps its distance from the same corner. */
                  <span
                    className="absolute block origin-bottom-left whitespace-nowrap text-left uppercase text-white motion-reduce:transition-none!"
                    style={{
                      left: u(82.5 / scale),
                      bottom: u(74 / scale),
                      transform: `scale(${1 / scale})`,
                      transition: move("left", "bottom", "transform"),
                      fontFamily: SANS,
                    }}
                  >
                    <span
                      className="block"
                      style={{
                        fontSize: u(20.6),
                        lineHeight: u(17),
                        fontWeight: 480,
                        letterSpacing: "-0.03em",
                      }}
                    >
                      {artist}
                    </span>
                    <span
                      className="block"
                      style={{
                        fontSize: u(12.8),
                        lineHeight: u(13),
                        fontWeight: 560,
                        letterSpacing: "-0.03em",
                        marginLeft: u(3),
                      }}
                    >
                      {title}
                    </span>
                  </span>
                )}
              </span>
              <span className="absolute inset-0 rounded-[inherit] group-focus-visible/disc:shadow-[inset_0_0_0_calc(var(--u)*5)_#fff]" />
            </button>
            <Hub open={open} animated={animated} />
          </div>
        </div>

        {/* The card's own edge, over the disc as well. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.07)]"
          style={{ borderRadius: u(RADIUS) }}
        />
      </div>
    </WidgetFrame>
  );
}

/** The clamp in the middle: a clear ring, a matte one, and a raised lip. */
function Hub({ open, animated }: { open: boolean; animated: boolean }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full motion-reduce:transition-none!"
      style={{
        width: u(HUB),
        height: u(HUB),
        opacity: open ? 0 : 1,
        transition: animated ? `opacity ${open ? "450ms ease-out" : "260ms ease-out"}` : undefined,
        boxShadow: `0 ${u(2)} ${u(14)} rgb(0 0 0 / 0.45)`,
      }}
    >
      <svg viewBox="-69.2 -69.2 138.4 138.4" className="block size-full">
        <circle r={68.3} fill="#8d8c97" stroke="#fdfdfd" strokeWidth={1.8} />
        <circle r={47.7} fill="#bab7bc" />
        <circle r={33.2} fill="#cac7ca" stroke="#e2e0e3" strokeWidth={3.4} />
        <circle r={29.5} fill="none" stroke="#c1bec2" strokeWidth={1.6} />
      </svg>
    </span>
  );
}

/** One digit of the clock. The next always comes up from below, nine to
 *  nought included, so time only ever runs one way. */
function Tick({ value, animated }: { value: string; animated: boolean }) {
  const stripRef = React.useRef<HTMLSpanElement>(null);
  const [pair, setPair] = React.useState([value, value]);
  if (pair[1] !== value) setPair([pair[1], value]);

  useIsomorphicLayoutEffect(() => {
    const strip = stripRef.current;
    if (!strip || pair[0] === pair[1] || !canMove(animated)) return;
    const roll = gsap.from(strip, { top: 0, duration: 0.32, ease: TRAVEL, clearProps: "top" });
    return () => {
      roll.revert();
    };
  }, [pair, animated]);

  return (
    <span className="relative inline-block [clip-path:inset(4%_-0.1em)]">
      <span className="invisible">{value}</span>
      <span ref={stripRef} className="absolute inset-x-0 -top-full flex flex-col items-center">
        <span>{pair[0]}</span>
        <span>{pair[1]}</span>
      </span>
    </span>
  );
}
