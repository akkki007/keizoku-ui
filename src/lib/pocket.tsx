"use client";

import * as React from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import { MOTION_OK, TRAVEL, useIsomorphicLayoutEffect } from "@/lib/widget";

/* The folder every Pocket Folder is made from: a back with a tab, whatever is
 * in it, and a pane in front with a name on it.
 *
 * Drawn 268 units wide and 225 tall, as one SVG, so it is sharp at any size.
 *
 * Each has a story: a few seconds of something happening to it, which plays
 * when it is pointed at, tapped or focused. A story ends where it began, so it
 * can always be left to finish. */

export const BACK_PATH =
  "M0 21C0 7 7 0 21 0H80C89 0 94 3.5 99 11L104 19C108 25 112 26.5 118 26.5H243C260 26.5 268 35 268 52V188C268 213 256 225 231 225H37C12 225 0 213 0 188Z";
export const PANE_PATH =
  "M0 85C0 65 9 56 29 56H239C259 56 268 65 268 85V185C268 209 256 221 232 221H36C12 221 0 209 0 185Z";

export interface PocketTone {
  /** The back, top and bottom. */
  back: [string, string];
  /** The pane, top, middle and bottom. */
  pane: [string, string, string];
  /** A second colour that comes up from the bottom left of the pane. */
  glow: string;
  /** The lip under the pane. */
  base: string;
}

/** Finds the parts of a drawing by the `data-k` they were given. */
export type Parts = (name: string) => Element[];
/** Adds to a timeline. Only `to` and `set`: at nought it must be the drawing. */
export type Story = (tl: gsap.core.Timeline, k: Parts) => void;

export interface PocketDesign {
  name: string;
  detail: string;
  tone: PocketTone;
  /** Behind the pane, sticking out of the top. */
  inside?: (id: string) => React.ReactNode;
  /** On the pane, and cut to its shape. */
  front?: (id: string) => React.ReactNode;
  /** On the pane, but free to hang over its edge. */
  over?: (id: string) => React.ReactNode;
  story: Story;
}

export interface PocketFolderProps {
  /** Another name for the folder. */
  name?: string;
  /** The line under it. */
  detail?: string;
  /** Makes it a link. Otherwise it is a button. */
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Plays once by itself when first seen, after this many seconds. */
  autoPlay?: number;
  /** Set false for a still picture. */
  animated?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const SANS = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';

/** How long it rests before the story starts again, if you are still there. */
const REST = 1.4;

export function pocket(design: PocketDesign) {
  const { tone, inside, front, over, story } = design;

  function Folder({
    name = design.name,
    detail = design.detail,
    href,
    onClick,
    autoPlay,
    animated = true,
    className,
    style,
  }: PocketFolderProps) {
    const id = React.useId();
    const svgRef = React.useRef<SVGSVGElement>(null);
    const tale = React.useRef<gsap.core.Timeline | null>(null);
    const near = React.useRef(false);

    useIsomorphicLayoutEffect(() => {
      const svg = svgRef.current;
      if (!svg || !animated) return;
      const media = gsap.matchMedia(svg);
      media.add(MOTION_OK, () => {
        let again: gsap.core.Tween | undefined;
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: TRAVEL, duration: 0.4 },
          onComplete: () => {
            again = gsap.delayedCall(REST, () => {
              if (near.current) tl.restart();
            });
          },
        });
        story(tl, (part) => gsap.utils.toArray<Element>(`[data-k~="${part}"]`, svg));
        tale.current = tl;

        let first: gsap.core.Tween | undefined;
        const seen = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return;
            seen.disconnect();
            first = gsap.delayedCall(autoPlay ?? 0, () => {
              if (!tl.isActive()) tl.restart();
            });
          },
          { threshold: 0.6 },
        );
        if (autoPlay !== undefined) seen.observe(svg);

        return () => {
          seen.disconnect();
          first?.kill();
          again?.kill();
          tale.current = null;
        };
      });
      return () => media.revert();
    }, [animated, autoPlay]);

    const arrive = () => {
      near.current = true;
      const tl = tale.current;
      if (tl && !tl.isActive()) tl.restart();
    };
    const leave = () => {
      near.current = false;
    };

    const shared = {
      "aria-label": `${name}, ${detail}`,
      onPointerEnter: arrive,
      onPointerLeave: leave,
      onFocus: arrive,
      onBlur: leave,
      className: cn(
        "group/pocket block w-full max-w-[268px] cursor-pointer select-none rounded-[12%] text-left focus-visible:outline-2 focus-visible:outline-offset-4",
        className,
      ),
      // Its own colour, which shows on light and dark alike.
      style: { outlineColor: tone.pane[1], ...style },
    };

    const drawing = (
      <svg
        ref={svgRef}
        aria-hidden
        viewBox="0 0 268 225"
        className="block w-full overflow-visible transition-[translate] duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)] group-hover/pocket:-translate-y-[2%] group-focus-visible/pocket:-translate-y-[2%]"
        style={{ fontFamily: SANS }}
      >
        <defs>
          <linearGradient id={`${id}back`} x2="0" y2="1">
            <stop stopColor={tone.back[0]} />
            <stop offset=".45" stopColor={tone.back[1]} />
          </linearGradient>
          <linearGradient id={`${id}pane`} x2="0" y2="1">
            <stop stopColor={tone.pane[0]} />
            <stop offset=".42" stopColor={tone.pane[1]} />
            <stop offset="1" stopColor={tone.pane[2]} />
          </linearGradient>
          <radialGradient id={`${id}glow`} cx=".05" cy=".95" r=".7">
            <stop stopColor={tone.glow} />
            <stop offset="1" stopColor={tone.glow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}rim`} x2="0" y2="1">
            <stop stopColor="#fff" stopOpacity=".75" />
            <stop offset=".2" stopColor="#fff" stopOpacity=".22" />
            <stop offset=".8" stopColor="#fff" stopOpacity=".16" />
            <stop offset="1" stopColor="#fff" stopOpacity=".42" />
          </linearGradient>
          <linearGradient id={`${id}shade`} x2="0" y2="1">
            <stop stopOpacity="0" />
            <stop offset="1" stopOpacity=".16" />
          </linearGradient>
          <clipPath id={`${id}clip`}>
            <path d={PANE_PATH} />
          </clipPath>
        </defs>
        <g data-k="all">
          <path d={BACK_PATH} fill={`url(#${id}back)`} />
          {inside?.(id)}
          <path d="M0 38H268V58H0Z" fill={`url(#${id}shade)`} />
          <path d={PANE_PATH} transform="translate(0 4)" fill={tone.base} />
          <path d={PANE_PATH} fill={`url(#${id}pane)`} />
          <path d={PANE_PATH} fill={`url(#${id}glow)`} opacity=".6" />
          <g clipPath={`url(#${id}clip)`}>{front?.(id)}</g>
          <path
            d={PANE_PATH}
            transform="translate(.8 .8) scale(.99403 .9928)"
            fill="none"
            stroke={`url(#${id}rim)`}
            strokeWidth="1.5"
          />
          {over?.(id)}
          <text x="19" y="185" fill="#fff" fontSize="19.6" fontWeight="600" letterSpacing="-.45">
            {name}
          </text>
          <text x="19" y="204" fill="#fff" fillOpacity=".9" fontSize="13.2" letterSpacing="-.2">
            {detail}
          </text>
        </g>
      </svg>
    );

    return href ? (
      <a href={href} onClick={onClick} {...shared}>
        {drawing}
      </a>
    ) : (
      <button type="button" onClick={onClick} {...shared}>
        {drawing}
      </button>
    );
  }
  Folder.displayName = `${design.name.replace(/\W/g, "")}Folder`;
  return Folder;
}

/* ── What the stories share ────────────────────────────────────────────── */

/** Draws lines from nothing. They need `pathLength={1}`. */
export function draw(
  tl: gsap.core.Timeline,
  lines: Element[],
  at: number,
  duration = 0.7,
  stagger = 0,
) {
  tl.set(lines, { strokeDasharray: "1 1", strokeDashoffset: 1 }, at)
    .to(lines, { strokeDashoffset: 0, duration, stagger }, at + 0.01)
    .set(lines, { strokeDasharray: "none", strokeDashoffset: 0 }, at + 0.02 + duration + stagger * lines.length);
}

/** Up and back down again. */
export function hop(
  tl: gsap.core.Timeline,
  parts: Element[],
  at: number,
  { y = -8, up = 0.45, hold = 0.7, stagger = 0.08 } = {},
) {
  tl.to(parts, { y, duration: up, stagger, ease: "back.out(1.7)" }, at).to(
    parts,
    { y: 0, duration: 0.45, stagger, ease: TRAVEL },
    at + up + hold,
  );
}
