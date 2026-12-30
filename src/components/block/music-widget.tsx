"use client";

import * as React from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import {
  canMove,
  STILL,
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

/* ── Player ────────────────────────────────────────────────────────────── */

/* The same track, on a wide card: the cover fades into the dark, and the part
 * already played is a wave that runs while the music does.
 *
 * Drawn on a card 1057 units wide. The controls are a panel of their own, 571
 * across, so in a narrow space the card becomes that panel with the cover
 * above it, and nothing in it gets too small to press. */

const INK = "#0d1313";
const QUIET = "#a8aeae";

/** Where the cover gives way to the card. */
const FADE =
  "#000 62.9%,rgb(0 0 0/.82) 70.2%,rgb(0 0 0/.6) 76.9%,rgb(0 0 0/.36) 84%,rgb(0 0 0/.15) 90.4%,rgb(0 0 0/.04) 95.6%,transparent";

/** The progress line, on the panel: from the first unit to the last, and the
 *  height it runs at. */
const LINE = { from: 50.3, start: 55.3, to: 524, y: 179.8 };
const KNOB = 8.3;
const WAVE = { height: 6, length: 40.5, crest: 79 };
/** Wavelengths a second. */
const FLOW = 0.55;

/** Everything about the line that changes between renders. */
interface Wave {
  /** How far through the track, from 0 to 1. */
  at: number;
  /** 1 is a full wave, 0 is flat. */
  lift: number;
  /** The entrance: how much of the way to `at` it has got. */
  grown: number;
  phase: number;
}
const waves = new WeakMap<Element, Wave>();

const knobAt = ({ at, grown }: Wave) => LINE.start + (LINE.to - LINE.start) * at * grown;

function wavePath(wave: Wave) {
  const end = knobAt(wave);
  const points: string[] = [];
  for (let x = LINE.from; ; x += 2) {
    const here = Math.min(x, end);
    const turn = ((here - WAVE.crest) / WAVE.length - wave.phase) * Math.PI * 2;
    const y = LINE.y - 0.4 - WAVE.height * wave.lift * Math.cos(turn);
    points.push(`${here.toFixed(1)} ${y.toFixed(2)}`);
    if (x >= end) break;
  }
  return `M${points.join("L")}`;
}

function restPath(wave: Wave) {
  // Short of the knob by a gap, and never past its own end.
  const from = Math.min(knobAt(wave) + KNOB + 6.4, LINE.to - 2.4);
  return `M${from.toFixed(1)} ${LINE.y}H${LINE.to - 2.4}`;
}

function drawWave(root: Element, wave: Wave) {
  root.querySelector("[data-wave]")?.setAttribute("d", wavePath(wave));
  root.querySelector("[data-rest]")?.setAttribute("d", restPath(wave));
  root.querySelector("[data-knob]")?.setAttribute("cx", knobAt(wave).toFixed(2));
}

/** Two bars, or the two halves of a triangle: the same eight points. */
const PAUSE = "M33.63 30.5L40.75 30.5L40.75 64.5L33.63 64.5ZM54.25 30.5L61.35 30.5L61.35 64.5L54.25 64.5Z";
const PLAY = "M36.5 30L50.5 38.75L50.5 56.25L36.5 65ZM50.5 38.75L64.5 47.5L64.5 47.5L50.5 56.25Z";

function buildPlayerMotion(root: HTMLElement): WidgetMotion {
  const wave = waves.get(root);
  const intro = gsap
    .timeline({ defaults: { ease: TRAVEL } })
    .from("[data-cover]", { scale: 1.14, opacity: 0, duration: 1.1, clearProps: "transform,opacity" }, 0)
    .from("[data-head]", { opacity: 0, y: -10, duration: 0.5, stagger: 0.07, clearProps: "transform,opacity" }, 0.3)
    .fromTo("[data-words]", WIPE, { ...WIPED, duration: 0.64, stagger: 0.09 }, 0.35)
    .from("[data-time]", { opacity: 0, duration: 0.4, clearProps: "transform,opacity" }, 0.7)
    .from(
      "[data-control]",
      {
        opacity: 0,
        scale: 0.6,
        duration: 0.5,
        // The middle first, then outwards.
        stagger: { each: 0.07, from: "center" },
        clearProps: "transform,opacity",
      },
      0.5,
    );
  if (wave) {
    intro.fromTo(
      wave,
      { grown: 0 },
      { grown: 1, duration: 1, onUpdate: () => drawWave(root, wave) },
      0.45,
    );
  }

  const drift = gsap.fromTo(
    "[data-drift]",
    { scale: 1, xPercent: 0 },
    { scale: 1.07, xPercent: -1.5, duration: 13, ease: "sine.inOut", repeat: -1, yoyo: true },
  );

  /* One clock for the wave and the cover, so both slow down together. */
  let last = 0;
  drift.pause();
  const idle = gsap.to(
    {},
    {
      duration: 1,
      repeat: -1,
      onUpdate: () => {
        const now = gsap.ticker.time;
        const passed = Math.min(0.1, now - last);
        last = now;
        if (!wave || wave.lift === 0) return;
        drift.time(drift.time() + passed * wave.lift);
        wave.phase = (wave.phase + FLOW * wave.lift * passed) % 1;
        drawWave(root, wave);
      },
    },
  );

  return {
    intro,
    idle,
    cleanup: () => {
      if (!wave) return;
      wave.grown = 1;
      wave.phase = 0;
      drawWave(root, wave);
    },
  };
}

export interface MusicPlayerProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "children" | "title"
> {
  title: string;
  artist: string;
  /** Artwork. It fills the left of the card, or the top of a narrow one. */
  cover: string;
  /** Length of the track, in seconds. */
  duration: number;
  /** Seconds played. Give it and the player shows exactly that; leave it out
   *  and the player keeps its own time. */
  elapsed?: number;
  /** Where the player's own clock starts. */
  defaultElapsed?: number;
  /** Called with the new time when the line is dragged. */
  onSeek?: (seconds: number) => void;
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  liked?: boolean;
  defaultLiked?: boolean;
  onLikedChange?: (liked: boolean) => void;
  shuffle?: boolean;
  defaultShuffle?: boolean;
  onShuffleChange?: (shuffle: boolean) => void;
  repeat?: boolean;
  defaultRepeat?: boolean;
  onRepeatChange?: (repeat: boolean) => void;
  /** Without these, both buttons start the track over. */
  onPrevious?: () => void;
  onNext?: () => void;
  /** Shows the corners at the top right, and is called when they are pressed. */
  onExpand?: () => void;
  /** Where the music is coming from: a logo, at the top left. */
  source?: React.ReactNode;
  heading?: string;
  /** The wave, and the controls that are switched on. */
  accent?: string;
  /** Set false for the still frame. */
  animated?: boolean;
}

/** A value the player keeps unless it is given one. */
function useOwn(
  given: boolean | undefined,
  first: boolean,
  onChange?: (value: boolean) => void,
): [boolean, () => void] {
  const [own, setOwn] = React.useState(first);
  const value = given ?? own;
  const toggle = () => {
    setOwn(!value);
    onChange?.(!value);
  };
  return [value, toggle];
}

export function MusicPlayer({
  title,
  artist,
  cover,
  duration,
  elapsed,
  defaultElapsed = 0,
  onSeek,
  playing: givenPlaying,
  defaultPlaying = true,
  onPlayingChange,
  liked: givenLiked,
  defaultLiked = false,
  onLikedChange,
  shuffle: givenShuffle,
  defaultShuffle = false,
  onShuffleChange,
  repeat: givenRepeat,
  defaultRepeat = false,
  onRepeatChange,
  onPrevious,
  onNext,
  onExpand,
  source,
  heading = "Now Playing",
  accent = "#ffe24c",
  animated = true,
  className,
  ...props
}: MusicPlayerProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [playing, togglePlaying] = useOwn(givenPlaying, defaultPlaying, onPlayingChange);
  const [liked, toggleLiked] = useOwn(givenLiked, defaultLiked, onLikedChange);
  const [shuffle, toggleShuffle] = useOwn(givenShuffle, defaultShuffle, onShuffleChange);
  const [repeat, toggleRepeat] = useOwn(givenRepeat, defaultRepeat, onRepeatChange);
  const [own, setOwn] = React.useState(defaultElapsed);

  /* A new track starts from the beginning. */
  const track = JSON.stringify([title, artist, cover]);
  const [current, setCurrent] = React.useState(track);
  if (current !== track) {
    setCurrent(track);
    setOwn(0);
  }

  const played = Math.max(0, Math.min(duration, elapsed ?? own));
  const at = duration > 0 ? played / duration : 0;

  /* What React draws is the first frame. After that the line is drawn by hand,
     so these must not change from one render to the next. */
  const [first] = React.useState<Wave>(() => ({ at, lift: playing ? 1 : 0, grown: 1, phase: 0 }));
  const [firstIcon] = React.useState(playing ? PAUSE : PLAY);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const wave = { ...first };
    waves.set(root, wave);
    return () => {
      gsap.killTweensOf(wave);
      waves.delete(root);
    };
  }, [first]);
  useWidgetMotion(rootRef, animated, buildPlayerMotion);

  /* The knob glides through each second, and jumps when it is dragged. */
  const seeking = React.useRef(false);
  const lastPlayed = React.useRef(played);
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const wave = root && waves.get(root);
    if (!root || !wave) return;
    const step = played - lastPlayed.current;
    lastPlayed.current = played;
    const glide = step > 0 && step <= 1.5;
    const still = seeking.current || !canMove(animated);
    seeking.current = false;
    gsap.to(wave, {
      at,
      duration: still ? 0 : glide ? 1 : 0.45,
      ease: glide ? "none" : TRAVEL,
      overwrite: "auto",
      onUpdate: () => drawWave(root, wave),
    });
  }, [at, played, animated]);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const wave = root && waves.get(root);
    if (!root || !wave) return;
    const moves = canMove(animated);
    gsap.to(wave, {
      lift: playing ? 1 : 0,
      duration: moves ? 0.5 : 0,
      ease: TRAVEL,
      overwrite: "auto",
      onUpdate: () => drawWave(root, wave),
    });
    gsap.to(root.querySelector("[data-toggle]"), {
      attr: { d: playing ? PAUSE : PLAY },
      duration: moves ? 0.32 : 0,
      ease: TRAVEL,
      overwrite: true,
    });
  }, [playing, animated]);

  /* A new track's names are wiped in; the first one's belong to the entrance. */
  const named = React.useRef(track);
  useIsomorphicLayoutEffect(() => {
    if (named.current === track) return;
    named.current = track;
    const words = rootRef.current?.querySelectorAll("[data-words]");
    if (!words || !canMove(animated)) return;
    gsap.fromTo(words, WIPE, {
      ...WIPED,
      duration: 0.64,
      stagger: 0.09,
      ease: TRAVEL,
      overwrite: true,
    });
  }, [track, animated]);

  /* The player's own clock. At the end it goes on to the next track, or round
     again. */
  const ticking = elapsed === undefined && playing && animated;
  const tick = React.useRef<() => void>(undefined);
  React.useEffect(() => {
    tick.current = () => {
      if (own + 1 <= duration) setOwn(own + 1);
      else if (onNext && !repeat) onNext();
      else setOwn(0);
    };
  });
  React.useEffect(() => {
    if (!ticking) return;
    const timer = window.setInterval(() => tick.current?.(), 1000);
    return () => window.clearInterval(timer);
  }, [ticking]);

  const seek = (seconds: number) => {
    setOwn(seconds);
    onSeek?.(seconds);
  };

  /** A small answer from the icon that was pressed. */
  const answer = (event: React.MouseEvent<HTMLElement>, from: gsap.TweenVars) => {
    const icon = event.currentTarget.querySelector("[data-icon]");
    if (!icon || !canMove(animated)) return;
    gsap.fromTo(
      icon,
      from,
      { x: 0, scale: 1, rotation: 0, duration: 0.45, ease: "back.out(2)", overwrite: true, clearProps: "transform" },
    );
  };

  const now = parts(played);
  const left = parts(duration - Math.floor(played));
  const quiet = (on: boolean) => ({ color: on ? accent : QUIET });

  return (
    <section
      aria-label={heading}
      className={cn("@container w-full max-w-[705px]", className)}
      {...props}
    >
      <div
        ref={rootRef}
        className="relative h-[calc(var(--u)*571)] w-full overflow-hidden text-white [--fade:to_bottom] [--u:calc(100cqi/571)] [transform:translateZ(0)] @min-[540px]:h-[calc(var(--u)*341)] @min-[540px]:[--fade:to_right] @min-[540px]:[--u:calc(100cqi/1057)]"
        style={
          {
            ...(animated ? null : STILL),
            borderRadius: u(44),
            backgroundColor: INK,
            boxShadow: `0 ${u(6.6)} ${u(20)} rgb(0 0 0 / 0.155)`,
            fontFamily: SANS,
            fontVariationSettings: '"opsz" 20',
            letterSpacing: "-0.02em",
          } as React.CSSProperties
        }
      >
        <div
          aria-hidden
          data-cover
          className="absolute left-0 top-0 h-[calc(var(--u)*290)] w-full overflow-hidden @min-[540px]:h-full @min-[540px]:w-[calc(var(--u)*520)]"
          style={{
            maskImage: `linear-gradient(var(--fade),${FADE})`,
            WebkitMaskImage: `linear-gradient(var(--fade),${FADE})`,
          }}
        >
          <div data-drift className="absolute inset-0 origin-[45%_40%]">
            <Cover src={cover} animated={animated} />
          </div>
        </div>

        <div className="absolute bottom-0 right-0" style={{ width: u(571), height: u(341) }}>
          <span data-head className="absolute" style={{ left: u(50.3), top: u(19.7), width: u(34.6) }}>
            {source}
          </span>
          <span
            data-head
            className="absolute inset-x-0 text-center text-[#e6ebeb]"
            style={{ top: u(24.2), fontSize: u(21.5), lineHeight: u(26), fontWeight: 500, paddingInline: u(100) }}
          >
            <span className="block truncate">{heading}</span>
          </span>
          {onExpand && (
            <span data-head className="absolute" style={{ left: u(489.7), top: u(14.4) }}>
              <Press
                label="Expand"
                size={44}
                onClick={(event) => {
                  answer(event, { scale: 1.3 });
                  onExpand();
                }}
              >
                <Icon box={28} style={{ color: QUIET }}>
                  <path d="M1.6 11V1.6H11M17 1.6H26.4V11M26.4 17V26.4H17M11 26.4H1.6V17" strokeWidth={3.2} />
                </Icon>
              </Press>
            </span>
          )}

          <div
            data-words
            className="absolute truncate"
            style={{
              left: u(48.5),
              top: u(71.4),
              width: u(420),
              fontSize: u(23),
              lineHeight: u(28),
              color: QUIET,
            }}
          >
            {artist}
          </div>
          <div
            data-words
            className="absolute truncate font-bold"
            style={{
              left: u(48.25),
              top: u(97),
              width: u(420),
              fontSize: u(42.5),
              lineHeight: u(52),
            }}
          >
            {title}
          </div>

          <span data-control className="absolute" style={{ left: u(474.1), top: u(87.55) }}>
            <Press
              label={liked ? "Remove from liked" : "Like"}
              pressed={liked}
              size={60}
              onClick={(event) => {
                answer(event, { scale: liked ? 0.85 : 0.55 });
                if (!liked && canMove(animated)) {
                  gsap.fromTo(
                    event.currentTarget.querySelector("[data-ring]"),
                    { scale: 0.5, opacity: 0.8 },
                    { scale: 1.3, opacity: 0, duration: 0.6, ease: "power2.out", overwrite: true },
                  );
                }
                toggleLiked();
              }}
            >
              <svg
                data-icon
                aria-hidden
                viewBox="0 0 45.8 38.3"
                className="overflow-visible transition-[fill,stroke] duration-[var(--k-dur-2)]"
                style={{ width: u(45.8), fill: liked ? "#dd312b" : "transparent", stroke: liked ? "#dd312b00" : QUIET }}
                strokeWidth={3.2}
              >
                <path d="M22.9 6.2C20.7 2.4 16.8 0 12.3 0 5.5 0 0 5.5 0 12.2c0 3.5 1.5 6.7 4 9L22.9 38.3 41.8 21.2c2.5-2.3 4-5.5 4-9C45.8 5.5 40.3 0 33.5 0 29 0 25.1 2.4 22.9 6.2Z" />
              </svg>
              {/* Thrown off as the heart fills, and gone at once. */}
              <span
                data-ring
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#dd312b] opacity-0"
              />
            </Press>
          </span>

          {/* The line, and the slider that is really underneath it. */}
          <div
            className="group/line absolute"
            style={{ left: u(41), top: u(161), width: u(491.3), height: u(37) }}
          >
            <input
              type="range"
              aria-label="Position"
              aria-valuetext={`${clock(played)} of ${clock(duration)}`}
              min={0}
              max={Math.floor(duration)}
              step={1}
              value={Math.floor(played)}
              onChange={(event) => {
                seeking.current = true;
                seek(Number(event.currentTarget.value));
              }}
              className="absolute inset-0 m-0 size-full cursor-pointer opacity-0"
            />
            <svg
              aria-hidden
              viewBox="41 161 491.3 37"
              className="pointer-events-none absolute inset-0 size-full overflow-visible"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path data-rest d={restPath(first)} stroke="#3e4444" strokeWidth={4.75} />
              <path data-wave d={wavePath(first)} stroke={accent} strokeWidth={6} />
              <circle
                data-knob
                cx={knobAt(first).toFixed(2)}
                cy={LINE.y}
                r={KNOB}
                fill="#fff"
                stroke="#fff"
                className="[stroke-opacity:0.28] [stroke-width:0] transition-[stroke-width] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover/line:[stroke-width:9] group-has-[:focus-visible]/line:[stroke-width:9]"
              />
            </svg>
          </div>

          <div
            data-time
            aria-hidden
            className="absolute flex justify-between"
            style={{
              left: u(48.75),
              right: u(47),
              top: u(193.45),
              fontSize: u(18),
              lineHeight: u(22),
              color: QUIET,
            }}
          >
            <Time {...now} animated={animated} />
            <Time {...left} minus animated={animated} />
          </div>

          <span data-control className="absolute" style={{ left: u(40.5), top: u(239.5) }}>
            <Press
              label="Shuffle"
              pressed={shuffle}
              size={60}
              onClick={(event) => {
                if (canMove(animated)) {
                  gsap.fromTo(
                    event.currentTarget.querySelectorAll("path"),
                    { strokeDasharray: "1 1", strokeDashoffset: 1 },
                    { strokeDashoffset: 0, duration: 0.5, stagger: 0.08, ease: TRAVEL, overwrite: true, clearProps: "strokeDasharray,strokeDashoffset" },
                  );
                }
                toggleShuffle();
              }}
            >
              <Icon box={39} height={45} style={quiet(shuffle)}>
                <path pathLength={1} d="M0 11.4H11.5L25.5 33.4H36.6" />
                <path pathLength={1} d="M0 33.4H11.5L25.5 11.4H36.6" />
                <path pathLength={1} d="M30.4 5L36.8 11.4 30.4 17.8M30.4 27L36.8 33.4 30.4 39.8" />
              </Icon>
            </Press>
          </span>

          <span data-control className="absolute" style={{ left: u(142), top: u(239) }}>
            <Press
              label="Previous"
              size={60}
              onClick={(event) => {
                answer(event, { x: -7 });
                // A few seconds in, the first press goes back to the start.
                if (onPrevious && played <= 3) onPrevious();
                else seek(0);
              }}
            >
              <Icon box={30} height={36} solid>
                <path d="M.9 1H7.25V35.6H.9ZM29.4.5L3 18.1 29.4 35.7Z" />
              </Icon>
            </Press>
          </span>

          <span data-control className="absolute" style={{ left: u(238.75), top: u(221.75) }}>
            <button
              type="button"
              aria-label={playing ? "Pause" : "Play"}
              onClick={togglePlaying}
              className="block cursor-pointer rounded-full bg-white outline-none transition-transform duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] hover:scale-105 focus-visible:shadow-[0_0_0_calc(var(--u)*4)_#0d1313,0_0_0_calc(var(--u)*8)_#fff] active:scale-95"
              style={{ width: u(95), height: u(95) }}
            >
              <svg aria-hidden viewBox="0 0 95 95" className="block size-full">
                <path data-toggle d={firstIcon} fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              </svg>
            </button>
          </span>

          <span data-control className="absolute" style={{ left: u(370.4), top: u(239) }}>
            <Press
              label="Next"
              size={60}
              onClick={(event) => {
                answer(event, { x: 7 });
                if (onNext) onNext();
                else seek(0);
              }}
            >
              <Icon box={30} height={36} solid>
                <path d="M29.1 1H22.75V35.6H29.1ZM.6.5L27 18.1.6 35.7Z" />
              </Icon>
            </Press>
          </span>

          <span data-control className="absolute" style={{ left: u(474.5), top: u(239.5) }}>
            <Press
              label="Repeat"
              pressed={repeat}
              size={60}
              onClick={(event) => {
                answer(event, { rotation: -180 });
                toggleRepeat();
              }}
            >
              <Icon box={41} height={45} style={quiet(repeat)}>
                <path d="M2.1 22V13.3H38.3M30.7 5.6L38.4 13.3 30.7 21" strokeWidth={3.2} />
                <path d="M39.1 22V31.6H3M10.7 23.9L3 31.6 10.7 39.3" strokeWidth={3.2} />
              </Icon>
            </Press>
          </span>
        </div>
      </div>
    </section>
  );
}

function Press({
  label,
  pressed,
  size,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  size: number;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="relative grid cursor-pointer place-items-center rounded-full outline-none transition-[scale,opacity] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] hover:scale-110 focus-visible:shadow-[inset_0_0_0_calc(var(--u)*3)_#fff] active:scale-90"
      style={{ width: u(size), height: u(size) }}
    >
      {children}
    </button>
  );
}

function Icon({
  box,
  height = box,
  solid,
  style,
  children,
}: {
  box: number;
  height?: number;
  solid?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <svg
      data-icon
      aria-hidden
      viewBox={`0 0 ${box} ${height}`}
      className="overflow-visible transition-colors duration-[var(--k-dur-2)]"
      style={{ width: u(box), height: u(height), ...style }}
      fill={solid ? "currentColor" : "none"}
      stroke={solid ? "none" : "currentColor"}
      strokeWidth={3}
      strokeMiterlimit={10}
    >
      {children}
    </svg>
  );
}

/** The cover, and the one before it underneath while the new one comes in. */
function Cover({ src, animated }: { src: string; animated: boolean }) {
  const frontRef = React.useRef<HTMLSpanElement>(null);
  const [pair, setPair] = React.useState([src, src]);
  if (pair[1] !== src) setPair([pair[1], src]);

  useIsomorphicLayoutEffect(() => {
    if (!frontRef.current || pair[0] === pair[1] || !canMove(animated)) return;
    const fade = gsap.from(frontRef.current, {
      opacity: 0,
      scale: 1.08,
      duration: 0.8,
      ease: TRAVEL,
      clearProps: "transform,opacity",
    });
    return () => {
      fade.revert();
    };
  }, [pair, animated]);

  return pair.map((url, index) => (
    <span
      key={index}
      ref={index === 1 ? frontRef : undefined}
      className="absolute inset-0 bg-cover bg-center"
      style={{ backgroundImage: `url(${JSON.stringify(url)})` }}
    />
  ));
}

/** Minutes and seconds, with the digits that change rolling. */
function Time({
  minutes,
  seconds,
  minus,
  animated,
}: {
  minutes: string;
  seconds: string;
  minus?: boolean;
  animated: boolean;
}) {
  return (
    <span className="inline-flex whitespace-pre">
      {minus && "-"}
      <Tick value={minutes} animated={animated} />
      <span>:</span>
      <Tick value={seconds[0]} animated={animated} />
      <Tick value={seconds[1]} animated={animated} />
    </span>
  );
}
