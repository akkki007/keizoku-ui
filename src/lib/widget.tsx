"use client";

import * as React from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { cn } from "@/lib/utils";

gsap.registerPlugin(CustomEase);

/* What the widgets share: the frame they sit in, the digits that roll, and
 * the rule for when they move. Each widget is still a file of its own; this
 * one arrives with whichever of them is installed.
 *
 * Every measurement is written on a 450-unit square and multiplied by one
 * variable, `--u`, which is the widget's own width over 450. */

export const SIZE = 450;

/** Continuous corners, traced from the artwork rather than approximated with
 *  a border-radius. The second is the 426-unit card inside a 12-unit frame. */
export const OUTLINE =
  "M93 0H357c28.89 0 43.33 0 54.73 4.72a62 62 0 0 1 33.55 33.55c4.72 11.39 4.72 25.84 4.72 54.73V357c0 28.89 0 43.33-4.72 54.73a62 62 0 0 1-33.55 33.55c-11.39 4.72-25.84 4.72-54.73 4.72H93c-28.89 0-43.33 0-54.73-4.72a62 62 0 0 1-33.55-33.55c-4.72-11.39-4.72-25.84-4.72-54.73V93c0-28.89 0-43.33 4.72-54.73a62 62 0 0 1 33.55-33.55c11.39-4.72 25.84-4.72 54.73-4.72Z";
export const INSET = 12;
export const INNER_OUTLINE =
  "M61.25 0H364.75c11.38 0 17.08 0 21.81.94a49 49 0 0 1 38.5 38.5c.94 4.73.94 10.43.94 21.81V364.75c0 11.38 0 17.08-.94 21.81a49 49 0 0 1-38.5 38.5c-4.73.94-10.43.94-21.81.94H61.25c-11.38 0-17.08 0-21.81-.94a49 49 0 0 1-38.5-38.5c-.94-4.73-.94-10.43-.94-21.81V61.25c0-11.38 0-17.08.94-21.81a49 49 0 0 1 38.5-38.5c4.73-.94 10.43-.94 21.81-.94Z";

/** A length on the 450-unit square. */
export const u = (units: number) => `calc(var(--u) * ${units})`;

/* ── Motion ────────────────────────────────────────────────────────────── */

/** `--k-ease-travel`, as GSAP takes it. */
export const TRAVEL = "keizoku-travel";
CustomEase.create(TRAVEL, "0.65,0,0.35,1");

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Layout effect in the browser, so a start state is set before paint. */
export const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

export interface WidgetMotion {
  /** Built paused; it plays the first time the widget is on screen. */
  intro: gsap.core.Timeline;
  /** Repeating motion. Runs after the entrance and only while visible. */
  idle?: gsap.core.Animation;
  cleanup?: () => void;
}

/** Runs a widget's entrance when it is first seen, and stops anything that
 *  repeats while it is off screen. Under reduced motion `build` never runs,
 *  so the markup has to be the finished frame. Keep `build` at module level
 *  or memoised: a new function rebuilds the motion. */
export function useWidgetMotion(
  ref: React.RefObject<HTMLElement | null>,
  animated: boolean,
  build: (root: HTMLElement) => WidgetMotion,
) {
  useIsomorphicLayoutEffect(() => {
    const root = ref.current;
    if (!root || !animated) return;
    const media = gsap.matchMedia(root);
    media.add(MOTION_OK, () => {
      const { intro, idle, cleanup } = build(root);
      intro.pause(0);
      idle?.pause(0);
      let visible = false;
      const settle = () => {
        if (visible) idle?.play();
      };
      intro.eventCallback("onComplete", settle);
      const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) idle?.pause();
        else if (intro.progress() === 1) settle();
        else intro.play();
      });
      visibility.observe(root);
      return () => {
        visibility.disconnect();
        cleanup?.();
      };
    });
    return () => media.revert();
  }, [ref, animated, build]);
}

/** Whether a one-off response, such as a click, may move. */
export function canMove(animated: boolean): boolean {
  return animated && window.matchMedia(MOTION_OK).matches;
}

/* ── Frame ─────────────────────────────────────────────────────────────── */

/** Collapses the motion scale for a still widget: states still change, they
 *  just do not travel. */
export const STILL = {
  "--k-dur-1": "0.01ms",
  "--k-dur-2": "0.01ms",
  "--k-dur-3": "0.01ms",
  "--k-dur-draw": "0.01ms",
};

export interface WidgetFrameProps extends React.ComponentPropsWithoutRef<"section"> {
  rootRef: React.RefObject<HTMLDivElement | null>;
  animated: boolean;
}

/** A size container, so everything inside scales as one object. */
export function WidgetFrame({
  rootRef,
  animated,
  className,
  children,
  ...props
}: WidgetFrameProps) {
  return (
    <section className={cn("@container w-full max-w-[450px]", className)} {...props}>
      <div
        ref={rootRef}
        className="relative aspect-square w-full"
        style={
          { "--u": `calc(100cqi / ${SIZE})`, ...(animated ? null : STILL) } as React.CSSProperties
        }
      >
        {children}
      </div>
    </section>
  );
}

/** Clips its children to one of the outlines above. */
export function WidgetSurface({
  inset = 0,
  className,
  children,
}: {
  inset?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const id = React.useId();
  const size = SIZE - inset * 2;
  return (
    <div
      className={cn("absolute overflow-hidden", className)}
      style={{ inset: u(inset), clipPath: `url(#${id})` }}
    >
      <svg aria-hidden className="absolute size-0">
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d={inset ? INNER_OUTLINE : OUTLINE} transform={`scale(${1 / size})`} />
        </clipPath>
      </svg>
      {children}
    </div>
  );
}

/* ── Digits ────────────────────────────────────────────────────────────── */

const TEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Text whose digits roll when they change. Each digit is a window onto a
 *  strip of ten; the strip's `top` is the only thing that moves, so a change
 *  of mind halfway turns it around rather than restarting it. Characters are
 *  matched from the right, so units stay units when the length changes. */
export function RollingText({ text }: { text: string }) {
  const characters = [...text];
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {characters.map((character, index) => {
          const key = characters.length - index;
          if (!/\d/.test(character)) return <span key={key}>{character}</span>;
          return (
            <span key={key} className="relative inline-block leading-none [clip-path:inset(0_-0.12em)]">
              <span className="invisible">{character}</span>
              <span
                data-reel={character}
                className="absolute inset-x-0 flex h-[10em] flex-col items-center transition-[top] duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)]"
                style={{ top: `${-Number(character)}em` }}
              >
                {TEN.map((digit) => (
                  <span key={digit} className="block h-[1em] shrink-0">
                    {digit}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}

/** Rolls every digit in from five away, whichever side has the room. */
export function rollIn(root: Element, selector = "[data-reel]"): gsap.core.Tween {
  return gsap.from(root.querySelectorAll<HTMLElement>(selector), {
    yPercent: (_, reel: HTMLElement) => (Number(reel.dataset.reel) >= 5 ? 50 : -50),
    duration: 0.9,
    stagger: 0.07,
    ease: TRAVEL,
    clearProps: "transform",
  });
}

/** A wipe from the left edge. The slack keeps ascenders and tails whole. */
export const WIPE = { clipPath: "inset(-20% 100% -20% 0%)" };
export const WIPED = { clipPath: "inset(-20% -5% -20% 0%)", clearProps: "clipPath" };
