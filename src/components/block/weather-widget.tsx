"use client";

import * as React from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { cn } from "@/lib/utils";
import { weatherArt, type WeatherCondition } from "./weather-art";

export { WEATHER_CONDITIONS, type WeatherCondition } from "./weather-art";

gsap.registerPlugin(CustomEase);

/* A square weather readout: current temperature, a one-line outlook, the
 * condition drawn as a halftone, and an hourly strip that scrolls under a fade.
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

/* ── The drawing ───────────────────────────────────────────────────────── */

/** Where each drawing sits. They share a 240-unit frame but fill it
 *  differently, so each is sized to the space between the outlook and the
 *  hours, and centred there by what it shows rather than by its frame. */
const PLACEMENT: Record<WeatherCondition, { left: number; top: number; size: number }> = {
  Sunny: { left: 114, top: 106.5, size: 197 },
  Cloudy: { left: 80, top: 74, size: 274 },
  Rainy: { left: 105, top: 88, size: 216 },
  "Partly Cloudy": { left: 98, top: 96, size: 233 },
  Thunderstorm: { left: 110, top: 93.5, size: 206 },
};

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
  /** The place, under the reading. Leave it out for no location row. */
  location?: string;
  /** The outlook. Wrap the part that matters in `<strong>`. */
  summary: React.ReactNode;
  /** The first three fit; the rest scroll. */
  forecast: WeatherHour[];
  /** Picks the drawing, and names it for anyone who cannot see it. */
  condition?: WeatherCondition;
  /** Set false for the still frame: no entrance and no movement. */
  animated?: boolean;
}

const MONO = 'var(--font-anonymous-pro, "Anonymous Pro"), ui-monospace, monospace';
const SANS = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';

export function WeatherWidget({
  temperature,
  location,
  summary,
  forecast,
  condition = "Cloudy",
  animated = true,
  className,
  ...props
}: WeatherWidgetProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const shownTemperature = React.useRef(temperature);
  const clipId = React.useId();
  const art = PLACEMENT[condition];

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !animated) return;

    const media = gsap.matchMedia(root);
    media.add(MOTION_OK, () => {
      const intro = gsap
        .timeline({ paused: true, defaults: { ease: TRAVEL, duration: 0.64 } })
        .add(rollReels(findReels(root)), 0)
        .from("[data-summary]", { clipPath: "inset(-10% 100% -10% 0%)", duration: 0.8 }, 0.2)
        .from("[data-art]", { clipPath: "inset(0% 100% 0% 0%)", duration: 1.2 }, 0.25);
      if (root.querySelector("[data-location]")) {
        intro.from("[data-location]", { clipPath: "inset(-10% 100% -10% 0%)" }, 0.3);
      }
      // Each hour brings its rule with it; the last one has none.
      root.querySelectorAll("[data-hour]").forEach((hour, index) => {
        const at = 0.75 + index * 0.08;
        const rule = hour.nextElementSibling;
        if (rule) intro.from(rule, { scaleY: 0 }, at - 0.05);
        intro.from(hour, { clipPath: "inset(-10% 100% -10% 0%)" }, at);
      });

      /* The entrance waits to be seen. */
      const visibility = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        visibility.disconnect();
        intro.play();
      });
      visibility.observe(root);
      return () => visibility.disconnect();
    });

    return () => media.revert();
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

          {location && (
            <div
              data-location
              className="absolute left-[calc(var(--u)*43)] top-[calc(var(--u)*109)] m-0 flex h-[calc(var(--u)*19)] max-w-[calc(var(--u)*140)] items-center gap-[calc(var(--u)*7)] text-[calc(var(--u)*18.5)] leading-none tracking-[-0.028em] text-[#b4b4b4]"
              style={{ fontFamily: MONO }}
            >
              <svg
                aria-hidden
                viewBox="4 2 16 20"
                fill="#fff"
                className="h-full w-[calc(var(--u)*15.2)] shrink-0"
              >
                <path
                  fillRule="evenodd"
                  d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0ZM9.2 10a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0-5.6 0Z"
                />
              </svg>
              <span className="truncate leading-[1.3]">{location}</span>
            </div>
          )}

          <div
            data-summary
            className="absolute right-[calc(var(--u)*44)] top-[calc(var(--u)*43.1)] m-0 w-[calc(var(--u)*214)] text-right text-[calc(var(--u)*23.17)] font-[330] leading-[calc(var(--u)*28.1)] tracking-[0.005em] [&_strong]:-mr-[0.025em] [&_strong]:font-[680] [&_strong]:tracking-[0.025em]"
            style={{ fontFamily: SANS }}
          >
            {summary}
          </div>

          <div data-art className="pointer-events-none absolute inset-0">
            {/* A data URL, so there is nothing for an image pipeline to do.
                Keyed, so a drawing never shows in another one's place. */}
            <img
              key={condition}
              src={weatherArt(condition, !animated)}
              alt={condition}
              decoding="sync"
              draggable={false}
              className="absolute m-0 block max-w-none"
              style={{
                left: `calc(var(--u) * ${art.left})`,
                top: `calc(var(--u) * ${art.top})`,
                width: `calc(var(--u) * ${art.size})`,
                height: `calc(var(--u) * ${art.size})`,
              }}
            />
          </div>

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
