"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { HeroPetals, type PetalsHandle } from "./hero-petals";
import { Pixel, PixelIcon } from "./pixel";
import { PALETTE } from "./sprites";

/* Every block is a multiple of the side column, so the composition scales
   from one value. Entrances are CSS: the page is finished without script.
   Script only answers the pointer. */

/** Play a one-off on top of whatever CSS has the element doing. */
function play(element: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions) {
  if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element.animate(frames, options);
}

/** A push that dies away: over, back, and to rest. */
const swing = (degrees: number): Keyframe[] =>
  [0, 1, -0.7, 0.45, -0.25, 0.1, 0].map((part) => ({
    rotate: `${degrees * part}deg`,
    easing: "ease-in-out",
  }));

type Look = readonly [x: number, y: number];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const darumaRef = useRef<HTMLButtonElement>(null);
  const petalsRef = useRef<PetalsHandle>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const [look, setLook] = useState<Look>([0, 0]);

  /** Blow from the middle of an element. */
  const gustFrom = (element: Element, extra: number) => {
    const box = element.getBoundingClientRect();
    const hero = sectionRef.current?.getBoundingClientRect();
    if (!hero) return;
    petalsRef.current?.gust(
      box.left + box.width / 2 - hero.left,
      box.top + box.height / 2 - hero.top,
      extra,
    );
  };

  const follow = (event: PointerEvent<HTMLElement>) => {
    const section = event.currentTarget;
    const hero = section.getBoundingClientRect();
    const [x, y] = [event.clientX - hero.left, event.clientY - hero.top];
    const from = pointerRef.current ?? { x, y };
    pointerRef.current = { x, y };
    petalsRef.current?.stir(x, y, x - from.x, y - from.y);

    const daruma = darumaRef.current?.getBoundingClientRect();
    if (daruma) {
      const toward = (distance: number) => (Math.abs(distance) < 36 ? 0 : Math.sign(distance));
      const next: Look = [
        toward(event.clientX - daruma.left - daruma.width / 2),
        toward(event.clientY - daruma.top - daruma.height / 2),
      ];
      setLook((now) => (now[0] === next[0] && now[1] === next[1] ? now : next));
    }

    // A finger is there to scroll, not to push things about.
    if (event.pointerType !== "mouse") return;
    section.style.setProperty("--lean", String((x / hero.width) * 2 - 1));
    lift(headlineRef.current, event.clientX, event.clientY);
  };

  const settle = () => {
    pointerRef.current = null;
    setLook([0, 0]);
    sectionRef.current?.style.setProperty("--lean", "0");
    lift(headlineRef.current, Infinity, Infinity);
  };

  return (
    <section
      ref={sectionRef}
      onPointerMove={follow}
      onPointerLeave={settle}
      className="hero relative isolate h-[560px] overflow-hidden border-b border-border [--col:44px] sm:[--col:88px] lg:h-[652px] lg:[--col:120px]"
    >
      <Structure />
      <HeroPetals ref={petalsRef} />

      {/* Left: gold on vermilion, with the daruma on top. */}
      <div className="absolute bottom-0 left-0">
        <Daruma
          ref={darumaRef}
          look={look}
          onGrant={(element) => gustFrom(element, 26)}
        />
        <Block
          rows={3}
          className="h-[calc(var(--col)*0.835)] w-[var(--col)] bg-[#ffaf02] [--flip:#ff5228] [animation-delay:200ms]"
        />
        <Block rows={4} className="size-[var(--col)] bg-[#ff5228] [--flip:#ffaf02]" />
        <Block
          rows={4}
          className="absolute bottom-0 left-full size-[calc(var(--col)/2)] bg-[#ffaf02] [--flip:#ff5228] [animation-delay:320ms]"
        />
      </div>
      <div className="hero-lean absolute bottom-0 left-[calc(var(--col)*1.66)] w-[calc(var(--col)*0.38)] [--depth:7px]">
        <Pixel name="torii" className="landing-rise w-full [animation-delay:480ms]" />
      </div>

      {/* Right: a diamond that turns a quarter at a time. */}
      <div aria-hidden className="absolute bottom-0 right-0">
        <Diamond />
        <Block
          rows={4}
          className="size-[var(--col)] bg-[#ff5228] [--flip:#ffaf02] [animation-delay:120ms]"
        />
      </div>
      <div className="hero-lean absolute bottom-0 left-[78%] w-[calc(var(--col)*0.36)] [--depth:-9px] max-sm:hidden">
        <Pixel
          name="pagoda"
          recolor={{ [PALETTE.l]: "var(--window)" }}
          className="hero-windows landing-rise w-full [animation-delay:560ms]"
        />
      </div>

      <Lantern />

      <div className="pointer-events-none flex h-full flex-col items-center px-[calc(var(--col)+12px)] pt-[150px] text-center sm:pt-[170px] lg:pt-[209px]">
        <Headline ref={headlineRef} onFan={(element) => gustFrom(element, 10)} />

        <Link
          href="/docs/weather-widget"
          className="landing-wipe group pointer-events-auto mt-auto mb-10 flex h-12 items-center gap-2.5 rounded-lg border border-border bg-background pl-1 pr-3 text-[15px] font-medium transition-colors duration-[var(--k-dur-1)] [animation-delay:900ms] hover:border-foreground/25"
        >
          <span className="relative grid size-[38px] place-items-center overflow-hidden rounded-md bg-[#1a1a18] text-white">
            <PixelIcon
              name="cloud"
              className="h-3 transition-[translate] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5"
            />
            {[12, 18, 24].map((left, index) => (
              <span
                key={left}
                className="hero-rain absolute top-[20px] h-1 w-0.5 bg-[#3799fc] opacity-0"
                style={{ left, animationDelay: `${index * 130}ms` }}
              />
            ))}
          </span>
          New: Weather Widget
          <PixelIcon
            name="chevron"
            className="ml-1 transition-transform duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover:translate-x-1"
          />
        </Link>
      </div>
    </section>
  );
}

/* ── The drawing behind it ─────────────────────────────────────────────── */

/** Stars of the dark theme: left and top in percent, then the wait. */
const STARS = [
  [14, 16, 0], [23, 38, 2.1], [31, 11, 3.4], [38, 72, 1.2], [46, 19, 4.2], [55, 8, 0.7],
  [61, 78, 2.8], [67, 24, 3.9], [72, 60, 1.7], [83, 14, 0.4], [87, 42, 3.1], [18, 62, 4.6],
];

/** Two columns and one quarter arc, drawn in, then travelled along. */
function Structure() {
  return (
    <div aria-hidden className="absolute inset-0 -z-10">
      {STARS.map(([left, top, wait]) => (
        <span
          key={left}
          className="hero-star absolute hidden size-0.5 bg-foreground opacity-50 dark:block"
          style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${wait}s` }}
        />
      ))}
      <span className="hero-draw absolute inset-y-0 left-[var(--col)] w-px bg-border" />
      <span className="hero-draw absolute inset-y-0 right-[var(--col)] w-px bg-border [animation-delay:120ms]" />
      <span className="hero-spark absolute left-[calc(var(--col)-1.5px)] top-0 size-1 bg-brand" />
      <span className="hero-spark absolute right-[calc(var(--col)-1.5px)] top-0 size-1 bg-brand [animation-delay:7s]" />
      <svg viewBox="0 0 948 948" className="absolute -left-[474px] -top-[749px] size-[948px]">
        <circle
          cx="474"
          cy="474"
          r="473.5"
          pathLength={1}
          fill="none"
          stroke="var(--border)"
          className="hero-arc"
        />
      </svg>
      <span className="hero-orbit absolute -left-[474px] -top-[749px] size-[948px]">
        <span className="absolute right-[-1.5px] top-1/2 size-1 bg-brand" />
      </span>
      <Node className="left-[calc(var(--col)-1.5px)] top-[182px] max-lg:hidden" />
      <Node className="left-[calc(var(--col)-1.5px)] top-[409px] [animation-delay:560ms]" />
      <Node className="right-[calc(var(--col)-1.5px)] top-[409px] [animation-delay:680ms]" />
    </div>
  );
}

function Node({ className }: { className: string }) {
  return <span className={`hero-node absolute size-1 bg-foreground ${className}`} />;
}

/* ── The headline ──────────────────────────────────────────────────────── */

const LETTER = "hero-letter";

/** Host Grotesk's own kerning for this line, in ems. The font can only apply
 *  it inside a run of text, and here every letter is its own box. */
const KERN: Record<string, number> = {
  Co: -0.012, nt: -0.015, ts: -0.01, wi: -0.016, st: -0.017,
  ta: -0.015, ay: -0.056, ow: -0.032, we: -0.04, "r.": -0.036,
};

/** Raise the letters near a point. They are measured where they rest, not
 *  where they have been raised to, or they would chase themselves. */
function lift(headline: HTMLHeadingElement | null, x: number, y: number) {
  if (!headline) return;
  const box = headline.getBoundingClientRect();
  const reach = parseFloat(getComputedStyle(headline).fontSize) * 1.5;
  const letters = [...headline.querySelectorAll<HTMLElement>(`.${LETTER}`)];
  const heights = letters.map((letter) => {
    const dx = box.left + letter.offsetLeft + letter.offsetWidth / 2 - x;
    const dy = box.top + letter.offsetTop + letter.offsetHeight / 2 - y;
    const near = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
    return near * near * -0.2;
  });
  letters.forEach((letter, index) => letter.style.setProperty("--lift", `${heights[index]}em`));
}

function Headline({
  ref,
  onFan,
}: {
  ref: RefObject<HTMLHeadingElement | null>;
  onFan: (element: Element) => void;
}) {
  const word = (text: string, after: number) => (
    <span className="inline-block whitespace-nowrap">
      {[...text].map((letter, index) => (
        <span
          key={index}
          className={LETTER}
          style={
            {
              "--wait": `${(after + index) * 26 + 160}ms`,
              marginRight: `${KERN[text.slice(index, index + 2)] ?? 0}em`,
            } as CSSProperties
          }
        >
          {letter}
        </span>
      ))}
    </span>
  );

  return (
    <h1
      ref={ref}
      className="relative font-display text-[clamp(2.3rem,10.4vw,4rem)] font-medium leading-none tracking-[-0.05em] sm:text-[clamp(3.5rem,6.67vw,6rem)] sm:leading-[0.985]"
    >
      <span className="sr-only">Components with staying power.</span>
      <span aria-hidden>
        {word("Components", 0)}{" "}
        <span
          className="hero-unfold pointer-events-auto inline-block"
          onPointerEnter={(event) => {
            play(
              event.currentTarget,
              [0, -16, 12, -10, 6, 0].map((degrees) => ({ rotate: `${degrees}deg` })),
              { duration: 620, easing: "steps(3, end)" },
            );
            onFan(event.currentTarget);
          }}
          style={{ transformOrigin: "50% 100%" }}
        >
          <Pixel name="fan" className="landing-fan inline-block h-[0.72em] w-auto align-[-0.03em]" />
        </span>{" "}
        {word("with", 10)} <br className="max-sm:hidden" />
        {word("staying", 13)} {word("power.", 19)}
      </span>
    </h1>
  );
}

/* ── The cast ──────────────────────────────────────────────────────────── */

/** One eye is painted when a wish is made, the other when it comes true. */
function Daruma({
  ref,
  look: [x, y],
  onGrant,
}: {
  ref: RefObject<HTMLButtonElement | null>;
  look: Look;
  onGrant: (element: Element) => void;
}) {
  const [granted, setGranted] = useState(false);
  const bodyRef = useRef<HTMLSpanElement>(null);

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={granted}
      aria-label="Paint the daruma's other eye"
      onPointerEnter={() =>
        play(bodyRef.current, swing(9), { duration: 1100 })
      }
      onClick={(event) => {
        setGranted(!granted);
        play(bodyRef.current, swing(granted ? 10 : 20), { duration: 1500 });
        if (!granted) onGrant(event.currentTarget);
      }}
      className="hero-ride relative mx-auto block w-[calc(var(--col)*0.46)] cursor-pointer before:absolute before:-inset-3 before:content-['']"
    >
      <span ref={bodyRef} className="landing-wobble relative block">
        <Pixel name="daruma" className="w-full" />
        {/* The eyes again, over the sprite's own, where they can move. */}
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          className="absolute inset-0 size-full"
        >
          <path d="M4 6h2v2h-2zM10 6h2v2h-2z" fill={PALETTE.w} />
          <g transform={`translate(${x} ${y})`}>
            <rect x="4" y="6" width="2" height="2" fill={PALETTE.k} className="hero-blink" />
            <rect
              x="10"
              y="6"
              width="2"
              height="2"
              fill={granted ? PALETTE.k : PALETTE.s}
              className="hero-blink"
            />
          </g>
        </svg>
      </span>
    </button>
  );
}

/** Let down from the bar on a cord. Pull it and the light changes. */
function Lantern() {
  const { resolvedTheme, setTheme } = useTheme();
  const swingRef = useRef<HTMLSpanElement>(null);
  const pullRef = useRef<HTMLSpanElement>(null);

  return (
    <div className="landing-lower absolute left-[76.6%] top-0 -translate-x-1/2">
      <button
        type="button"
        aria-label="Pull the lantern to switch between light and dark"
        onPointerEnter={(event) =>
          // It swings the way it was brushed.
          play(swingRef.current, swing(event.movementX < 0 ? 16 : -16), { duration: 1900 })
        }
        onClick={() => {
          play(
            pullRef.current,
            [{ translate: "0 0" }, { translate: "0 16px", offset: 0.35 }, { translate: "0 0" }],
            { duration: 420, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
          );
          setTheme(resolvedTheme === "dark" ? "light" : "dark");
        }}
        className="block cursor-pointer px-3 pb-3"
      >
        <span ref={swingRef} className="hero-sway relative block">
          <span ref={pullRef} className="flex flex-col items-center">
            {/* Longer than it looks, so a pull does not show its end. */}
            <span className="-mt-8 h-[52px] w-0.5 bg-foreground lg:h-16" />
            <span className="relative">
              <span
                aria-hidden
                className="hero-glow absolute left-1/2 top-1/2 -z-10 hidden size-44 -translate-x-1/2 -translate-y-1/2 rounded-full dark:block"
              />
              <Pixel
                name="lantern"
                recolor={{ [PALETTE.l]: "var(--flame)" }}
                className="hero-flame w-7 lg:w-8"
              />
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}

function Diamond() {
  const [turns, setTurns] = useState(0);
  return (
    <div
      onPointerEnter={() => setTurns(turns + 1)}
      className="transition-[rotate] duration-[var(--k-dur-draw)] ease-[var(--k-ease-travel)]"
      style={{ rotate: `${turns * 90}deg` }}
    >
      <div className="landing-turn size-[var(--col)]">
        <div className="landing-rise size-full bg-[#ff5228] [animation-delay:320ms] [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]" />
      </div>
    </div>
  );
}

/** A flat of colour. The pointer turns over the pixels it crosses, and they
 *  come back a step at a time. */
function Block({ rows, className }: { rows: number; className: string }) {
  return (
    <div aria-hidden className={cn("landing-rise grid grid-cols-4", className)}>
      {Array.from({ length: rows * 4 }, (_, index) => (
        <span key={index} className="hero-cell" />
      ))}
    </div>
  );
}
