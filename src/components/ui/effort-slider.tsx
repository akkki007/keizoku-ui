"use client";

import * as React from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { cn } from "@/lib/utils";

gsap.registerPlugin(CustomEase);

/* A slider for how hard something should think.
 *
 * It is a real range input with a drawing on top: the input takes the pointer,
 * the arrow keys and the screen reader, and the drawing follows its value. The
 * last stop is a different place from the others. The track fills with stars,
 * the brain changes colour, and the card takes a knock as it lands.
 *
 * Everything is sized in ems of the root, so one font size scales the lot. */

/** Half a native thumb, which is where the ends of the travel are. */
const INSET = "0.615em";
/** The marks sit a little further in than the thumb goes. */
const MARK_INSET = "0.85em";

const TRAVEL = "effort-travel";
CustomEase.create(TRAVEL, "0.25,0.8,0.3,1");

const MOTION_OK = "(prefers-reduced-motion: no-preference)";
const canMove = (animated: boolean) => animated && window.matchMedia(MOTION_OK).matches;

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/* ── The last stop ─────────────────────────────────────────────────────── */

type Rgb = readonly [number, number, number];

const STARS: Rgb[] = [
  [226, 224, 246],
  [204, 200, 226],
  [112, 200, 240],
  [122, 186, 214],
  [150, 104, 184],
  [120, 122, 190],
  [222, 110, 190],
  [168, 82, 146],
  [122, 146, 200],
];
const SPARKS: Rgb[] = [
  [236, 236, 244],
  [140, 222, 224],
  [186, 166, 232],
  [255, 255, 255],
];

/** The sky along the track: near black, through plum, to blue at the brain. */
const SKY: [at: number, colour: string][] = [
  [0, "#0d0a20"],
  [0.42, "#0f0a21"],
  [0.55, "#271332"],
  [0.63, "#331947"],
  [0.72, "#2a1a55"],
  [0.82, "#2f2566"],
  [1, "#3b4490"],
];

const ROWS = 5;
const RAYS = 14;
/** Side of the canvas around the thumb, in ems. */
const HALO = 9;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const between = (from: number, to: number) => from + Math.random() * (to - from);
/** The same cell is lit on every visit, whatever the width. */
const scatter = (index: number) => {
  const wave = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return wave - Math.floor(wave);
};

interface Star {
  column: number;
  row: number;
  /** What it is, and what it is on its way to. */
  colour: [number, number, number];
  light: number;
  goal: Rgb;
  goalLight: number;
  until: number;
}

interface Galaxy {
  enter: (landing: boolean) => void;
  leave: () => void;
  destroy: () => void;
}

/** Runs the two canvases: the sky under the thumb and the light around it. */
function createGalaxy(sky: HTMLCanvasElement, halo: HTMLCanvasElement, still: boolean): Galaxy {
  const under = sky.getContext("2d");
  const over = halo.getContext("2d");
  const state = { shown: 0 };
  let stars: Star[] = [];
  let landedAt = -10;
  let time = 0;
  let onScreen = true;
  let running = false;

  const rays = Array.from({ length: RAYS }, (_, index) => ({
    angle: ((index + 0.18 + (scatter(index) - 0.5) * 0.14) / RAYS) * Math.PI * 2,
    dots: 5 + Math.floor(scatter(index + 40) * 5),
    colour: SPARKS[index % SPARKS.length],
    light: 0.75,
    until: 0,
  }));
  const burst = Array.from({ length: 30 }, (_, index) => ({
    angle: ((index + scatter(index + 80)) / 30) * Math.PI * 2,
    reach: 1.2 + scatter(index + 120) * 0.7,
    colour: index % 4 === 0 ? pick(STARS) : pick(SPARKS),
  }));
  const glints = Array.from({ length: 7 }, () => ({ x: 0, y: 0, size: 0.1, until: 0 }));

  const relight = (star: Star, share: number) => {
    star.goal = pick(STARS);
    star.goalLight = between(0.42 + share * 0.28, 1);
    star.until = time + between(0.12, 1);
  };

  const fit = (canvas: HTMLCanvasElement) => {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width === width && canvas.height === height) return false;
    canvas.width = width;
    canvas.height = height;
    return true;
  };

  const seed = () => {
    const pitch = sky.height / ROWS;
    const columns = pitch > 0 ? Math.ceil(sky.width / pitch) : 0;
    stars = [];
    for (let column = 0; column < columns; column++) {
      const share = column / columns;
      const density = 0.38 + 0.52 * smooth(0.3, 0.68, share);
      for (let row = 0; row < ROWS; row++) {
        if (scatter(column * ROWS + row) > density) continue;
        const colour = pick(STARS);
        const star: Star = {
          column,
          row,
          colour: [...colour],
          light: between(0.4, 1),
          goal: colour,
          goalLight: 1,
          until: 0,
        };
        relight(star, share);
        stars.push(star);
      }
    }
  };

  const drawSky = (passed: number) => {
    if (!under) return;
    const { width, height } = sky;
    under.clearRect(0, 0, width, height);
    under.globalAlpha = state.shown;
    const ground = under.createLinearGradient(0, 0, width, 0);
    for (const [at, colour] of SKY) ground.addColorStop(at, colour);
    under.fillStyle = ground;
    under.fillRect(0, 0, width, height);

    const pitch = height / ROWS;
    const size = pitch * 0.7;
    const blend = 1 - Math.exp(-passed * 22);
    for (const star of stars) {
      const share = (star.column * pitch) / width;
      if (time > star.until) relight(star, share);
      star.light += (star.goalLight - star.light) * blend;
      for (let channel = 0; channel < 3; channel++) {
        star.colour[channel] += (star.goal[channel] - star.colour[channel]) * blend;
      }
      const [red, green, blue] = star.colour;
      under.globalAlpha = state.shown * star.light * (0.36 + 0.64 * smooth(0.12, 0.6, share));
      under.fillStyle = `rgb(${red | 0} ${green | 0} ${blue | 0})`;
      under.beginPath();
      under.roundRect(
        star.column * pitch + (pitch - size) / 2,
        star.row * pitch + (pitch - size) / 2,
        size,
        size,
        size * 0.22,
      );
      under.fill();
    }
  };

  const drawHalo = () => {
    if (!over) return;
    const em = halo.width / HALO;
    const middle = halo.width / 2;
    const age = time - landedAt;
    over.clearRect(0, 0, halo.width, halo.height);

    const glow = (radius: number, colour: string, light: number) => {
      const fill = over.createRadialGradient(middle, middle, 0, middle, middle, radius * em);
      fill.addColorStop(0, `rgb(${colour} / ${light})`);
      fill.addColorStop(0.45, `rgb(${colour} / ${light * 0.62})`);
      fill.addColorStop(1, `rgb(${colour} / 0)`);
      over.globalAlpha = 1;
      over.fillStyle = fill;
      over.fillRect(0, 0, halo.width, halo.height);
    };
    glow(2.6, "70 44 190", 0.26 * state.shown);
    if (age < 0.32) glow(2.55, "255 255 255", 0.6 * (1 - age / 0.32) ** 1.4);

    const square = (radius: number, angle: number, size: number, colour: Rgb, light: number) => {
      over.globalAlpha = Math.max(0, light);
      over.fillStyle = `rgb(${colour.join(" ")})`;
      over.fillRect(
        middle + (Math.cos(angle) * radius - size / 2) * em,
        middle + (Math.sin(angle) * radius - size / 2) * em,
        size * em,
        size * em,
      );
    };

    const grown = Math.min(1, age / 0.28);
    for (const ray of rays) {
      if (time > ray.until) {
        ray.colour = pick(SPARKS);
        ray.light = between(0.4, 0.8);
        ray.until = time + between(0.3, 1.8);
      }
      for (let dot = 0; dot < ray.dots * grown; dot++) {
        const along = dot / ray.dots;
        square(
          1.41 + dot * 0.25,
          ray.angle,
          0.122 * (1 - along * 0.66),
          ray.colour,
          state.shown * ray.light * (1 - along) ** 1.1,
        );
      }
    }

    // Sparks thrown off the outline. They hold their ground before they go.
    if (age < 0.5) {
      const flown = (age / 0.5) ** 1.35;
      for (const { angle, reach, colour } of burst) {
        square(0.95 + reach * flown, angle, 0.135, colour, 1 - (age / 0.5) ** 2);
      }
    }

    for (const glint of glints) {
      if (time > glint.until) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.sqrt(Math.random()) * 0.82;
        glint.x = Math.cos(angle) * radius;
        glint.y = Math.sin(angle) * radius;
        glint.size = between(0.09, 0.16);
        glint.until = time + between(0.08, 0.42);
      }
      over.globalAlpha = state.shown * 0.92;
      over.fillStyle = "#eef2ff";
      over.fillRect(
        middle + (glint.x - glint.size / 2) * em,
        middle + (glint.y - glint.size / 2) * em,
        glint.size * em,
        glint.size * em,
      );
    }
  };

  const draw = (passed: number) => {
    drawSky(passed);
    drawHalo();
  };
  const tick = (_: number, delta: number) => {
    const passed = Math.min(0.1, delta / 1000);
    time += passed;
    draw(passed);
  };
  const run = () => {
    const wanted = onScreen && state.shown > 0 && !still;
    if (wanted === running) return;
    running = wanted;
    if (wanted) gsap.ticker.add(tick);
    else gsap.ticker.remove(tick);
  };

  const resize = new ResizeObserver(() => {
    const changed = fit(sky);
    if (changed) seed();
    if (fit(halo) || changed) draw(0);
  });
  resize.observe(sky);
  resize.observe(halo);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    run();
  });
  visibility.observe(sky);

  const show = (shown: number, duration: number) =>
    gsap.to(state, {
      shown,
      duration: still ? 0 : duration,
      ease: "none",
      overwrite: true,
      onStart: run,
      onUpdate: run,
      onComplete: () => {
        run();
        draw(0);
      },
    });

  return {
    enter: (landing) => {
      if (landing && !still) landedAt = time;
      show(1, 0.07);
    },
    leave: () => show(0, 0.16),
    destroy: () => {
      gsap.killTweensOf(state);
      gsap.ticker.remove(tick);
      resize.disconnect();
      visibility.disconnect();
    },
  };
}

/** The knock on landing: four frames of it, each smaller than the last. */
function knock(root: HTMLElement) {
  const em = parseFloat(getComputedStyle(root).fontSize);
  const by = (steps: number[]) => steps.map((step) => step * em);
  return gsap.to(root, {
    keyframes: {
      x: by([0, 0.07, -0.1, 0.07, 0, -0.03, 0]),
      y: by([0, 0.1, 0.05, -0.1, 0.04, 0, 0]),
    },
    duration: 0.22,
    ease: "none",
    onComplete: () => {
      gsap.set(root, { clearProps: "transform" });
    },
  });
}

/* ── Component ─────────────────────────────────────────────────────────── */

export interface EffortSliderProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "defaultValue" | "onChange"
> {
  /** One name per stop, from least to most. */
  levels?: string[];
  /** The stop it is on, counted from zero. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number, level: string) => void;
  /** The stop to point out underneath. Null for none. */
  recommended?: number | null;
  label?: string;
  /** What the two ends of the track mean. */
  low?: string;
  high?: string;
  /** Explains the setting, behind the question mark. */
  help?: string;
  /** Set false and the last stop is a stop like any other. */
  galaxy?: boolean;
  /** Submits the stop with a form. */
  name?: string;
  disabled?: boolean;
  /** Set false and changes happen at once. */
  animated?: boolean;
}

const LEVELS = ["Low", "Medium", "High", "Extra", "Max", "Galaxy"];
const SANS = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';

export function EffortSlider({
  levels = LEVELS,
  value,
  defaultValue = 1,
  onValueChange,
  recommended = 1,
  label = "Effort",
  low = "Faster",
  high = "Smarter",
  help,
  galaxy = true,
  name,
  disabled,
  animated = true,
  className,
  style,
  ...props
}: EffortSliderProps) {
  const last = Math.max(1, levels.length - 1);
  const [own, setOwn] = React.useState(defaultValue);
  const level = Math.min(last, Math.max(0, value ?? own));
  const place = level / last;
  const cosmic = galaxy && level === last;

  const rootRef = React.useRef<HTMLDivElement>(null);
  const skyRef = React.useRef<HTMLCanvasElement>(null);
  const haloRef = React.useRef<HTMLCanvasElement>(null);
  const galaxyRef = React.useRef<Galaxy>(null);

  /* The thumb's position is one number on the root, tweened here. React only
     ever writes the first one, so the two never disagree about it. */
  const [firstPlace] = React.useState(place);
  const thumb = React.useRef({ x: firstPlace });
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const at = thumb.current;
    const move = gsap.to(at, {
      x: place,
      duration: canMove(animated) ? 0.333 : 0,
      ease: TRAVEL,
      onUpdate: () => root.style.setProperty("--x", String(at.x)),
    });
    return () => {
      move.kill();
    };
  }, [place, animated]);

  React.useEffect(() => {
    if (!galaxy || !skyRef.current || !haloRef.current) return;
    const sky = createGalaxy(skyRef.current, haloRef.current, !canMove(animated));
    galaxyRef.current = sky;
    return () => {
      sky.destroy();
      galaxyRef.current = null;
    };
  }, [galaxy, animated]);

  const arrived = React.useRef(false);
  React.useEffect(() => {
    const root = rootRef.current;
    // Being there already is not an arrival.
    const landing = arrived.current;
    arrived.current = true;
    if (!cosmic || !root) return;
    const sky = galaxyRef.current;
    sky?.enter(landing);
    const shake = landing && canMove(animated) ? knock(root) : null;
    return () => {
      shake?.revert();
      sky?.leave();
    };
  }, [cosmic, animated]);

  const helpId = React.useId();
  const across = (inset: string, share: number | string) =>
    `calc(${inset} + ${share} * (100% - 2 * ${inset}))`;

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      className={cn(
        "relative w-[17.3em] max-w-full rounded-[0.64em] bg-[#181818] px-[0.96em] text-[13px] leading-none text-[#7d7d7d] shadow-[inset_0_0_0_1px_#282828,0_0.6em_1.8em_rgb(0_0_0/0.22)]",
        disabled && "opacity-50",
        className,
      )}
      style={
        { "--x": firstPlace, fontFamily: SANS, height: "10.17em", ...style } as React.CSSProperties
      }
      {...props}
    >
      <div className="flex items-center pt-[0.9em] text-[1.045em]">
        <span aria-hidden className="text-[#808080]">
          {label}
        </span>
        <span
          aria-hidden
          className={cn("ml-[0.7em]", cosmic ? "text-[#a3d7ff]" : "text-[#f7f7f7]")}
        >
          <Swap text={levels[level] ?? ""} animated={animated} />
        </span>
        {help && (
          <span className="group/help relative -top-[0.07em] ml-auto mr-[0.1em] flex">
            <button
              type="button"
              aria-label={`About ${label.toLowerCase()}`}
              aria-describedby={helpId}
              className="relative grid size-[0.95em] cursor-help place-items-center rounded-full text-[#8a8a8a] outline-offset-2 transition-colors duration-[var(--k-dur-1)] before:absolute before:-inset-[0.8em] hover:text-[#d0d0d0] focus-visible:outline-2 focus-visible:outline-[#ff93bb]"
            >
              <svg
                aria-hidden
                viewBox="0 0 19 19"
                className="size-full overflow-visible"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx={9.5} cy={9.5} r={8.7} strokeWidth={1.5} />
                <path strokeWidth={1.5} d="M7.2 7.4a2.4 2.4 0 1 1 3.7 2c-.9.6-1.4 1-1.4 1.9" />
                <circle cx={9.5} cy={13.7} r={0.55} fill="currentColor" strokeWidth={0.7} />
              </svg>
            </button>
            <span
              role="tooltip"
              id={helpId}
              className="pointer-events-none invisible absolute bottom-[calc(100%+0.7em)] right-[-0.7em] z-10 w-max max-w-[15em] rounded-[0.5em] bg-[#2a2a2a] px-[0.8em] py-[0.6em] text-[0.9em] leading-[1.45] text-[#e6e6e6] opacity-0 shadow-[0_0_0_1px_#3a3a3a] transition-[opacity,visibility] duration-[var(--k-dur-1)] group-focus-within/help:visible group-focus-within/help:opacity-100 group-hover/help:visible group-hover/help:opacity-100"
            >
              {help}
            </span>
          </span>
        )}
      </div>

      <div
        aria-hidden
        className="absolute inset-x-[0.96em] top-[3.93em] flex justify-between text-[0.95em]"
      >
        <span>{low}</span>
        <span className="mr-[0.03em]">{high}</span>
      </div>

      <div className="@container absolute inset-x-[0.96em] top-[5.9em] h-[1.564em] rounded-[0.3em] bg-[#272727] has-focus-visible:outline-[1.5px] has-focus-visible:outline-offset-[0.4em] has-focus-visible:outline-white/45">
        {/* What has been covered. The sky is as wide as the whole track and
            this is the window onto it, so the stars stay where they are. */}
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 overflow-hidden rounded-l-[0.3em]"
          style={{ width: across(INSET, "var(--x)") }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#33292e,color-mix(in_oklab,#7a5273,#66476f_calc(var(--x)*100%))_62%,color-mix(in_oklab,#a2689c,#765bab_calc(var(--x)*100%)))]" />
          {galaxy && <canvas ref={skyRef} className="absolute left-0 top-0 h-full w-[100cqi]" />}
        </div>

        {levels.map((text, index) => (
          <span
            key={text}
            aria-hidden
            className={cn(
              "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full",
              index === recommended
                ? "h-[0.79em] w-[0.256em] bg-white/[0.27]"
                : "size-[0.25em] bg-white/[0.21]",
            )}
            style={{ left: across(MARK_INSET, index / last) }}
          />
        ))}

        <div
          aria-hidden
          className="pointer-events-none absolute top-[calc(50%+0.04em)]"
          style={{ left: across(INSET, "var(--x)") }}
        >
          <Brain cosmic={cosmic} animated={animated} />
          {galaxy && (
            <canvas
              ref={haloRef}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ width: `${HALO}em`, height: `${HALO}em`, maxWidth: "none" }}
            />
          )}
        </div>

        <input
          type="range"
          min={0}
          max={last}
          step={1}
          value={level}
          name={name}
          disabled={disabled}
          aria-label={label}
          aria-valuetext={levels[level]}
          onChange={(event) => {
            const next = Number(event.currentTarget.value);
            setOwn(next);
            onValueChange?.(next, levels[next]);
          }}
          className="absolute inset-x-0 top-1/2 m-0 h-[max(44px,2.4em)] w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent opacity-0 disabled:cursor-not-allowed [&::-moz-range-thumb]:size-[1.23em] [&::-webkit-slider-thumb]:size-[1.23em] [&::-webkit-slider-thumb]:appearance-none"
        />
      </div>

      {recommended !== null && levels[recommended] !== undefined && (
        <div aria-hidden className="absolute inset-x-[0.96em] top-[8.37em] text-[0.95em]">
          <span
            className="absolute whitespace-nowrap"
            style={{
              left: across(MARK_INSET, recommended / last),
              transform: `translateX(${recommended === 0 ? -12 : recommended >= last ? -88 : -39}%)`,
            }}
          >
            Recommended
          </span>
        </div>
      )}
    </div>
  );
}

/** A word that gives way to another a letter at a time: the old one lifts off
 *  out of focus while the new one comes up underneath it. */
function Swap({ text, animated }: { text: string; animated: boolean }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [words, setWords] = React.useState<{ from: string | null; to: string }>({
    from: null,
    to: text,
  });
  if (words.to !== text) setWords({ from: words.to, to: text });

  useIsomorphicLayoutEffect(() => {
    const root = ref.current;
    if (!root || words.from === null) return;
    const settle = () => setWords((current) => ({ from: null, to: current.to }));
    if (!canMove(animated)) {
      const done = requestAnimationFrame(settle);
      return () => cancelAnimationFrame(done);
    }
    const change = gsap
      .timeline({ onComplete: settle })
      .to(
        root.querySelectorAll("[data-from] > *"),
        {
          y: "-0.34em",
          opacity: 0,
          filter: "blur(0.2em)",
          duration: 0.13,
          stagger: 0.012,
          ease: "power1.in",
        },
        0.02,
      )
      .from(
        root.querySelectorAll("[data-to] > *"),
        {
          y: "0.42em",
          opacity: 0,
          filter: "blur(0.26em)",
          duration: 0.17,
          stagger: 0.018,
          ease: "power2.out",
        },
        0.04,
      );
    return () => {
      change.revert();
    };
  }, [words, animated]);

  const letters = (word: string) =>
    [...word].map((letter, index) => (
      <span key={index} className="inline-block whitespace-pre">
        {letter}
      </span>
    ));

  return (
    <span ref={ref} className="relative inline-block whitespace-nowrap">
      {words.from !== null && (
        <span data-from className={cn("absolute left-0 top-0", !animated && "invisible")}>
          {letters(words.from)}
        </span>
      )}
      <span data-to>{letters(words.to)}</span>
    </span>
  );
}

/** One lobe, on a square 100 across. The other is its reflection. */
const LOBE =
  "M-18.0 49.4C-11.2 48.1 -6.3 42.5 -4.8 34.5C-4.5 32.8 -4.4 10.5 -4.8 8.7C-5.2 6.2 -6.9 5.8 -9.4 7.5C-14.5 10.8 -18.6 10.6 -20.3 7.1C-21.6 4.3 -20.0 1.8 -15.7 0.2C-13.3 -0.8 -10.6 -3.1 -7.8 -6.9C-5.4 -10.0 -4.5 -14.8 -4.5 -23.7C-4.6 -41.3 -4.9 -43.0 -8.2 -46.3C-15.0 -53.2 -25.6 -49.9 -27.8 -40.2C-28.3 -38.0 -28.1 -36.8 -26.7 -32.9C-24.6 -27.0 -30.0 -23.4 -34.2 -27.8C-36.8 -30.4 -38.0 -30.3 -40.4 -27.1C-44.6 -21.5 -45.5 -15.3 -42.4 -12.7C-39.7 -10.5 -39.1 -9.5 -39.3 -7.6C-39.4 -6.2 -39.7 -5.9 -43.2 -2.4C-48.2 2.6 -49.3 4.9 -49.7 10.5C-50.2 18.7 -43.6 26.9 -35.9 27.8C-30.4 28.4 -27.7 30.7 -28.8 34.2C-29.4 36.3 -30.9 37.3 -33.7 37.3C-36.5 37.3 -37.3 38.0 -36.9 39.9C-36.3 42.9 -31.3 47.8 -27.6 49.0C-24.2 50.1 -21.9 50.2 -18.0 49.4Z";

function Brain({ cosmic, animated }: { cosmic: boolean; animated: boolean }) {
  const id = React.useId();
  const face = (outline: string, fill: string, shown: boolean, glow?: string) => (
    <svg
      viewBox="-62 -62 124 124"
      className="absolute inset-0 size-full overflow-visible transition-opacity duration-[var(--k-dur-1)]"
      style={{ opacity: shown ? 1 : 0, filter: glow }}
    >
      <g fill={outline} stroke={outline} strokeWidth={23} strokeLinejoin="round">
        <path d={LOBE} />
        <path d={LOBE} transform="scale(-1 1)" />
      </g>
      {/* One square of colour behind both lobes, so it runs across the pair. */}
      <rect x={-52} y={-52} width={104} height={104} fill={fill} clipPath={`url(#${id}-lobes)`} />
    </svg>
  );
  return (
    <div
      className="absolute size-[1.765em]"
      style={{
        transform: `translate(-50%, -50%) scale(${cosmic ? 1.33 : 1})`,
        transition: animated ? "transform 260ms cubic-bezier(0.25,0.8,0.3,1)" : undefined,
      }}
    >
      <svg className="absolute size-0">
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={-42} y1={-44} x2={42} y2={44}>
          <stop stopColor="#82bcff" />
          <stop offset="0.42" stopColor="#978ffd" />
          <stop offset="0.68" stopColor="#ab85f9" />
          <stop offset="1" stopColor="#d58cf2" />
        </linearGradient>
        <clipPath id={`${id}-lobes`}>
          <path d={LOBE} />
          <path d={LOBE} transform="scale(-1 1)" />
        </clipPath>
      </svg>
      {face("#641338", "#fd91ba", !cosmic)}
      {face("#23107e", `url(#${id})`, cosmic, "drop-shadow(0 0 0.18em rgb(44 22 160 / 0.6))")}
    </div>
  );
}
