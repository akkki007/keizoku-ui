"use client";

import * as React from "react";
import gsap from "gsap";
import {
  canMove,
  SIZE,
  TRAVEL,
  u,
  useWidgetMotion,
  WidgetFrame,
  WidgetSurface,
  WIPE,
  WIPED,
  type WidgetMotion,
} from "@/lib/widget";

/* A browser's start page, cut down to one square: the profile, the sites kept
 * for later, and the three things worth a button.
 *
 * The compass needle follows the pointer around the widget. The bookmarks are
 * dealt out as an overlapping row; pointing at one slides the row to its right
 * out of the way, never the mark itself, so the target does not move from
 * under the pointer. */

export interface Bookmark {
  name: string;
  href: string;
  /** Fills a disc: 68 by 68 on the widget's 450-unit square. */
  mark: React.ReactNode;
}

/* ── Geometry ──────────────────────────────────────────────────────────── */

const COMPASS = { x: 71.3, y: 68.3, r: 24.8 };
/** Where the needle rests, in degrees clockwise from north. */
const REST = 51.5;

const STACK = { x: 45.5, y: 210.8, size: 68, pitch: 40, open: 30 };

const BUTTON = { y: 310.8, width: 111, height: 93.6 };

/* ── Motion ────────────────────────────────────────────────────────────── */

function buildMotion(root: HTMLElement): WidgetMotion {
  const intro = gsap
    .timeline({ defaults: { ease: TRAVEL } })
    .from("[data-needle]", { rotation: "-=540", svgOrigin: "0 0", duration: 1.5 }, 0)
    .from("[data-cap]", { y: -90, duration: 0.8 }, 0.1)
    .from("[data-flag]", { clipPath: "inset(0% 0% 100% 0%)", duration: 0.32 }, 0.45)
    .fromTo("[data-title]", WIPE, { ...WIPED, duration: 0.64 }, 0.55)
    // Dealt from the first disc, the furthest travelling longest.
    .from(
      "[data-deal]",
      {
        x: (index: number, item: HTMLElement) => -index * (STACK.pitch / STACK.size) * item.offsetWidth,
        duration: (index: number) => 0.4 + index * 0.09,
      },
      0.6,
    )
    .from(
      "[data-action]",
      { clipPath: "inset(0% 50% 0% 50% round 99em)", duration: 0.5, stagger: 0.09, clearProps: "clipPath" },
      0.95,
    );

  /* The needle turns by the shortest way round, so it never unwinds. */
  const needle = root.querySelector("[data-needle]");
  const bearing = { turn: 0 };
  const point = () => gsap.set(needle, { rotation: bearing.turn, svgOrigin: "0 0" });
  const turn = gsap.quickTo(bearing, "turn", { duration: 0.5, ease: "power2.out", onUpdate: point });
  let target = 0;
  const aim = (degrees: number) => {
    if (intro.isActive()) return;
    target += ((((degrees - REST - target) % 360) + 540) % 360) - 180;
    turn(target);
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const box = root.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * SIZE - COMPASS.x;
    const y = ((event.clientY - box.top) / box.height) * SIZE - COMPASS.y;
    if (Math.hypot(x, y) < 8) return;
    aim((Math.atan2(x, -y) * 180) / Math.PI);
  };
  const onLeave = () => aim(REST);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", onLeave);

  return {
    intro,
    cleanup: () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(bearing);
    },
  };
}

/** What each icon does when its button is pointed at. */
function gesture(kind: Action, icon: Element): gsap.core.Animation {
  const swing = { ease: "sine.inOut" };
  if (kind === "search") {
    // Looks around, once.
    return gsap.to(icon, {
      keyframes: { x: ["0%", "9%", "0%", "-9%", "0%"], y: ["0%", "-7%", "-13%", "-7%", "0%"] },
      duration: 0.64,
      ...swing,
    });
  }
  if (kind === "privacy") {
    return gsap.to(icon, {
      keyframes: { rotation: [0, 14, -10, 12, -6, 0] },
      transformOrigin: "50% 90%",
      duration: 0.8,
      ...swing,
    });
  }
  return gsap.to(icon.querySelectorAll("[data-arc]"), {
    keyframes: { y: [0, 3, 0] },
    duration: 0.4,
    ...swing,
  });
}

/* ── Component ─────────────────────────────────────────────────────────── */

type Action = "voice" | "search" | "privacy";

export interface BookmarksWidgetProps
  extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  bookmarks: Bookmark[];
  /** How many are not shown, for the last disc. Left out, there is no disc. */
  more?: number;
  /** Where the last disc goes. */
  moreHref?: string;
  label?: string;
  /** The microphone is a toggle; this is told which way it went. */
  onVoice?: (listening: boolean) => void;
  onSearch?: () => void;
  onPrivacy?: () => void;
  /** Set false for the still frame. */
  animated?: boolean;
}

const SANS = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';

export function BookmarksWidget({
  bookmarks,
  more,
  moreHref,
  label = "Bookmarks",
  onVoice,
  onSearch,
  onPrivacy,
  animated = true,
  ...props
}: BookmarksWidgetProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState<number | null>(null);
  const [listening, setListening] = React.useState(false);

  useWidgetMotion(rootRef, animated, buildMotion);

  /* While it listens, the microphone fills and empties like a level meter. */
  const levelRef = React.useRef<SVGRectElement>(null);
  React.useEffect(() => {
    const level = levelRef.current;
    if (!level || !listening || !canMove(animated)) return;
    const meter = gsap.to(level, {
      attr: { y: () => gsap.utils.random(-12, 8) },
      duration: 0.16,
      ease: "none",
      repeat: -1,
      repeatRefresh: true,
    });
    return () => {
      meter.revert();
    };
  }, [listening, animated]);

  const hasMore = more !== undefined && more > 0;
  const titles = [label, ...bookmarks.map((site) => site.name), hasMore ? `${more} more` : ""];
  const title = open === null ? 0 : open + 1;

  const disc = (index: number) => ({
    left: u(STACK.x + index * STACK.pitch),
    top: u(STACK.y),
    width: u(STACK.size),
    height: u(STACK.size),
    transform: `translateX(${open !== null && index > open ? (STACK.open / STACK.size) * 100 : 0}%)`,
  });
  const discClass =
    "absolute transition-transform duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)]";
  const watch = (index: number) => ({
    onPointerEnter: () => setOpen(index),
    onFocus: () => setOpen(index),
    onBlur: () => setOpen(null),
  });
  const faceClass =
    "block size-full overflow-hidden rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#007aff]";

  const actions: { kind: Action; label: string; x: number; icon: React.ReactNode; press?: () => void }[] = [
    {
      kind: "voice",
      label: "Voice search",
      x: 45.5,
      icon: <Microphone levelRef={levelRef} listening={listening} />,
      press: () => {
        setListening(!listening);
        onVoice?.(!listening);
      },
    },
    { kind: "search", label: "Search", x: 171.1, icon: <Lens />, press: onSearch },
    { kind: "privacy", label: "Privacy report", x: 293.4, icon: <Hand />, press: onPrivacy },
  ];

  return (
    <WidgetFrame rootRef={rootRef} animated={animated} aria-label={label} {...props}>
      <WidgetSurface className="bg-white">
        <svg
          aria-hidden
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="absolute inset-0 size-full"
          fill="none"
        >
          <Compass />
          <g data-cap>
            <Cap />
          </g>
          <path
            data-flag
            d="M54.4 147.7H71.2Q75.3 147.7 75.3 151.8V185.4Q75.3 188.6 72.8 186.4L62.8 177.6 52.8 186.4Q50.2 188.6 50.2 185.4V151.8Q50.2 147.7 54.4 147.7Z"
            fill="#8e8e93"
          />
        </svg>

        {/* The heading gives way to the name of the site pointed at. */}
        <div
          data-title
          className="absolute overflow-hidden whitespace-nowrap text-[#828282]"
          style={{
            left: u(91.1),
            top: u(145),
            width: u(318),
            height: u(46),
            fontFamily: SANS,
            fontSize: u(34.2),
            fontWeight: 375,
            letterSpacing: "0.003em",
            lineHeight: u(46),
          }}
        >
          {titles.map((text, index) => (
            <div
              key={index}
              aria-hidden={index !== 0}
              className="absolute inset-x-0 top-0 transition-transform duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)]"
              style={{ transform: `translateY(${Math.sign(index - title) * 100}%)` }}
            >
              {text}
            </div>
          ))}
        </div>

        <div onPointerLeave={() => setOpen(null)}>
          {bookmarks.map((site, index) => (
            <div key={site.href} className={discClass} style={disc(index)}>
              <a
                data-deal
                href={site.href}
                aria-label={site.name}
                className={faceClass}
                {...watch(index)}
              >
                {site.mark}
              </a>
            </div>
          ))}
          {hasMore && (
            <div className={discClass} style={disc(bookmarks.length)}>
              <MoreDisc
                href={moreHref}
                className={`${faceClass} relative bg-[#f2f2f2] text-[#0a7cea] shadow-[inset_0_0_0_max(1px,calc(var(--u)*1.2))_#e6e6e6]`}
                {...watch(bookmarks.length)}
              >
                <span className="sr-only">{more} more bookmarks</span>
                <span
                  aria-hidden
                  className="absolute inset-x-0 text-center leading-none"
                  style={{
                    top: u(18.6),
                    fontFamily: SANS,
                    fontSize: u(27.8),
                    fontWeight: 520,
                    letterSpacing: "0.006em",
                  }}
                >
                  +{more}
                </span>
              </MoreDisc>
            </div>
          )}
        </div>

        {actions.map(({ kind, label: name, x, icon, press }) => {
          const on = kind === "voice" && listening;
          return (
            <button
              key={kind}
              data-action
              type="button"
              aria-label={name}
              aria-pressed={kind === "voice" ? listening : undefined}
              onClick={press}
              onPointerEnter={(event) => {
                const drawing = event.currentTarget.querySelector("[data-icon]");
                if (drawing && canMove(animated) && !gsap.isTweening(drawing)) gesture(kind, drawing);
              }}
              className={`absolute cursor-pointer outline-offset-2 transition-colors duration-[var(--k-dur-1)] focus-visible:outline-2 focus-visible:outline-[#007aff] ${
                on
                  ? "bg-[#007aff] text-white"
                  : "bg-[#f2f2f2] text-[#007aff] shadow-[inset_0_0_0_max(1px,calc(var(--u)*1.2))_#e6e6e6] hover:bg-[#e8e8ea] active:bg-[#dcdce0]"
              }`}
              style={{
                left: u(x),
                top: u(BUTTON.y),
                width: u(BUTTON.width),
                height: u(BUTTON.height),
                borderRadius: u(BUTTON.height / 2),
              }}
            >
              <svg
                aria-hidden
                viewBox={`0 0 ${BUTTON.width} ${BUTTON.height}`}
                className="absolute inset-0 size-full overflow-visible"
              >
                <g data-icon>{icon}</g>
              </svg>
            </button>
          );
        })}
      </WidgetSurface>
    </WidgetFrame>
  );
}

/** A link when there is somewhere to go, and plain text when there is not. */
function MoreDisc({
  href,
  ...props
}: React.ComponentPropsWithoutRef<"a"> & { href?: string }) {
  return href ? <a data-deal href={href} {...props} /> : <span data-deal {...(props as object)} />;
}

/* ── Artwork ───────────────────────────────────────────────────────────── */

const TICKS = Array.from({ length: 72 }, (_, index) => index);

function Compass() {
  const id = React.useId();
  return (
    <g transform={`translate(${COMPASS.x} ${COMPASS.y})`}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#25c8fb" />
        <stop offset="0.5" stopColor="#1f9ef6" />
        <stop offset="1" stopColor="#1a63e0" />
      </linearGradient>
      <circle r={COMPASS.r} fill={`url(#${id})`} />
      {/* Turned rather than computed, so server and browser agree on them. */}
      <g stroke="#fff" strokeOpacity={0.55} strokeWidth={0.5}>
        {TICKS.map((tick) => (
          <path
            key={tick}
            d={tick % 2 ? "M0-23.4V-21.2" : "M0-23.4V-19.4"}
            transform={`rotate(${tick * 5})`}
          />
        ))}
      </g>
      <g data-needle>
        <g transform={`rotate(${REST})`}>
          <path d="M-3.1 0 0-21.6 3.1 0Z" fill="#e0453f" />
          <path d="M-3.1 0 0 21.6 3.1 0Z" fill="#fff" />
        </g>
      </g>
    </g>
  );
}

function Cap() {
  return (
    <>
      <path
        d="M361.3 66V74.5C361.3 81 369 85.3 379 85.3S396.4 81 396.4 74.5V66Z"
        fill="#1c1c1e"
      />
      {/* The board, with a white edge of its own to stand clear of the crown. */}
      <path
        d="M356.6 59.5 374.9 51Q379 49.1 383.1 51L401.4 59.5Q405.2 61.8 401.4 64L383.1 72.6Q379 74.5 374.9 72.6L356.6 64Q352.8 61.8 356.6 59.5Z"
        fill="#1c1c1e"
        stroke="#fff"
        strokeWidth={5}
        paintOrder="stroke"
      />
      <path d="M378.8 61.8 366 67.6Q364.7 68.2 364.7 69.8V81.5" stroke="#fff" strokeWidth={2.6} />
      <ellipse cx={378.9} cy={61.9} rx={4.1} ry={2.3} fill="#fff" />
      <path
        d="M364.8 80.9Q365.8 82.6 367 84.3 367.7 85.4 367.7 86.6V91.2Q367.7 93.8 364.9 93.8T362 91.2V86.6Q362 85.4 362.7 84.3 363.9 82.6 364.8 80.9Z"
        fill="#1c1c1e"
      />
    </>
  );
}

function Microphone({
  levelRef,
  listening,
}: {
  levelRef: React.Ref<SVGRectElement>;
  listening: boolean;
}) {
  const id = React.useId();
  return (
    <>
      <clipPath id={id}>
        <rect x={48.4} y={25.1} width={14.4} height={29.8} rx={7.2} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect
          x={48.4}
          y={25.1}
          width={14.4}
          height={29.8}
          fill="currentColor"
          fillOpacity={listening ? 0.35 : 1}
        />
        {listening && (
          <rect ref={levelRef} x={48.4} y={0} width={14.4} height={29.8} fill="currentColor" transform="translate(0 37)" />
        )}
      </g>
      <g fill="none" stroke="currentColor" strokeWidth={3.8} strokeLinecap="round">
        <path data-arc d="M41.7 43.2V46.2A13.9 14.4 0 0 0 69.5 46.2V43.2" />
        <path d="M55.6 61.5V68.4M46 68.6H65.2" />
      </g>
    </>
  );
}

function Lens() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={4.4} strokeLinecap="round">
      <circle cx={52.5} cy={43.8} r={16.1} />
      <path d="M64.4 56.2 74 65.8" />
    </g>
  );
}

function Hand() {
  return (
    <path
      fill="currentColor"
      d="M36.9 33.7a2.9 2.9 0 0 1 5.8 0V44.4a.9.9 0 0 0 1.8 0V26.2a2.9 2.9 0 0 1 5.8 0V43.2a.9.9 0 0 0 1.8 0V24.1a2.9 2.9 0 0 1 5.8 0V43.2a.9.9 0 0 0 1.8 0V27.5a2.9 2.9 0 0 1 5.8 0V52.4L71 44.4c1.9-2.9 6.4-1.4 5.6 2.2L71.8 60.4C69 68.4 63 72.9 54 72.9 43 72.9 36.9 66.6 36.9 56Z"
    />
  );
}

/* ── Marks ─────────────────────────────────────────────────────────────── */

/* Third-party marks, for the sites they stand for. Any node that fills the
   disc works as a `mark`. */

function Disc({
  fill,
  edge,
  children,
}: {
  fill: string;
  edge?: boolean;
  children: React.ReactNode;
}) {
  return (
    <svg aria-hidden viewBox="0 0 68 68" className="block size-full">
      <circle cx={34} cy={34} r={34} fill={fill} />
      {edge && <circle cx={34} cy={34} r={33.4} fill="none" stroke="#e6e6e6" strokeWidth={1.2} />}
      {children}
    </svg>
  );
}

/** Centres a 24-unit mark on the disc. */
const centred = (scale: number, x = 0, y = 0) =>
  `translate(${34 + x} ${34 + y}) scale(${scale}) translate(-12 -12)`;

export function ChatGptMark() {
  return (
    <Disc fill="#74aa9c">
      <path fill="#fff" transform={centred(2.03)} d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
    </Disc>
  );
}

export function DribbbleMark() {
  return (
    <Disc fill="#fff" edge>
      <circle cx={34} cy={34} r={22} fill="#ea4c89" />
      <path fill="#b2215a" transform={centred(1.92)} d="M12 24C5.385 24 0 18.615 0 12S5.385 0 12 0s12 5.385 12 12-5.385 12-12 12zm10.12-10.358c-.35-.11-3.17-.953-6.384-.438 1.34 3.684 1.887 6.684 1.992 7.308 2.3-1.555 3.936-4.02 4.395-6.87zm-6.115 7.808c-.153-.9-.75-4.032-2.19-7.77l-.066.02c-5.79 2.015-7.86 6.025-8.04 6.4 1.73 1.358 3.92 2.166 6.29 2.166 1.42 0 2.77-.29 4-.814zm-11.62-2.58c.232-.4 3.045-5.055 8.332-6.765.135-.045.27-.084.405-.12-.26-.585-.54-1.167-.832-1.74C7.17 11.775 2.206 11.71 1.756 11.7l-.004.312c0 2.633.998 5.037 2.634 6.855zm-2.42-8.955c.46.008 4.683.026 9.477-1.248-1.698-3.018-3.53-5.558-3.8-5.928-2.868 1.35-5.01 3.99-5.676 7.17zM9.6 2.052c.282.38 2.145 2.914 3.822 6 3.645-1.365 5.19-3.44 5.373-3.702-1.81-1.61-4.19-2.586-6.795-2.586-.825 0-1.63.1-2.4.285zm10.335 3.483c-.218.29-1.935 2.493-5.724 4.04.24.49.47.985.68 1.486.08.18.15.36.22.53 3.41-.43 6.8.26 7.14.33-.02-2.42-.88-4.64-2.31-6.38z" />
    </Disc>
  );
}

export function NotionMark() {
  return (
    <Disc fill="#fff" edge>
      <path fill="#000" transform={centred(1.76, 2)} d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z" />
    </Disc>
  );
}

export function BehanceMark() {
  return (
    <Disc fill="#4176fa">
      <path fill="#fff" transform={centred(1.645)} d="M16.969 16.927a2.561 2.561 0 0 0 1.901.677 2.501 2.501 0 0 0 1.531-.475c.362-.235.636-.584.779-.99h2.585a5.091 5.091 0 0 1-1.9 2.896 5.292 5.292 0 0 1-3.091.88 5.839 5.839 0 0 1-2.284-.433 4.871 4.871 0 0 1-1.723-1.211 5.657 5.657 0 0 1-1.08-1.874 7.057 7.057 0 0 1-.383-2.393c-.005-.8.129-1.595.396-2.349a5.313 5.313 0 0 1 5.088-3.604 4.87 4.87 0 0 1 2.376.563c.661.362 1.231.87 1.668 1.485a6.2 6.2 0 0 1 .943 2.133c.194.821.263 1.666.205 2.508h-7.699c-.063.79.184 1.574.688 2.187ZM6.947 4.084a8.065 8.065 0 0 1 1.928.198 4.29 4.29 0 0 1 1.49.638c.418.303.748.711.958 1.182.241.579.357 1.203.341 1.83a3.506 3.506 0 0 1-.506 1.961 3.726 3.726 0 0 1-1.503 1.287 3.588 3.588 0 0 1 2.027 1.437c.464.747.697 1.615.67 2.494a4.593 4.593 0 0 1-.423 2.032 3.945 3.945 0 0 1-1.163 1.413 5.114 5.114 0 0 1-1.683.807 7.135 7.135 0 0 1-1.928.259H0V4.084h6.947Zm-.235 12.9c.308.004.616-.029.916-.099a2.18 2.18 0 0 0 .766-.332c.228-.158.411-.371.534-.619.142-.317.208-.663.191-1.009a2.08 2.08 0 0 0-.642-1.715 2.618 2.618 0 0 0-1.696-.505h-3.54v4.279h3.471Zm13.635-5.967a2.13 2.13 0 0 0-1.654-.619 2.336 2.336 0 0 0-1.163.259 2.474 2.474 0 0 0-.738.62 2.359 2.359 0 0 0-.396.792c-.074.239-.12.485-.137.734h4.769a3.239 3.239 0 0 0-.679-1.785l-.002-.001Zm-13.813-.648a2.254 2.254 0 0 0 1.423-.433c.399-.355.607-.88.56-1.413a1.916 1.916 0 0 0-.178-.891 1.298 1.298 0 0 0-.495-.533 1.851 1.851 0 0 0-.711-.274 3.966 3.966 0 0 0-.835-.073H3.241v3.631h3.293v-.014ZM21.62 5.122h-5.976v1.527h5.976V5.122Z" />
    </Disc>
  );
}

/** A block letter, for a site with no mark of its own. */
export function FontsMark() {
  return (
    <Disc fill="#000">
      <path fill="#fff" d="M16.3 22H51.7V28.8H26.7V31H46.4V38H26.7V46.4H16.3Z" />
    </Disc>
  );
}
