"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { PALETTE } from "./sprites";

export interface PetalsHandle {
  /** Blow outwards from a point, in pixels from the hero's corner. */
  gust: (x: number, y: number, extra?: number) => void;
  /** Where the pointer is, and how far it came since the last call. */
  stir: (x: number, y: number, dx: number, dy: number) => void;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** How fast it falls and drifts once nothing is pushing it. */
  fall: number;
  drift: number;
  phase: number;
  shape: number;
  fill: string;
  /** Seconds left on the ground. Null while it is in the air. */
  rest: number | null;
  /** Thrown up by a gust, so it is not replaced. */
  extra: boolean;
}

/** Four ways a petal lies as it turns, full face to edge on. Each run is
 *  [x, y, length] in cells, and a cell is three pixels. */
const CELL = 3;
const SHAPES = [
  [[1, 0, 2], [0, 1, 3], [0, 2, 2]],
  [[0, 0, 2], [0, 1, 3], [1, 2, 2]],
  [[0, 1, 3], [1, 2, 1]],
  [[1, 0, 1], [0, 1, 2], [0, 2, 1]],
];
const FILLS = [PALETTE.p, PALETTE.p, PALETTE.p, PALETTE.o];
const REST = 2.4;
const REACH = 420;
const MOST = 90;

const between = (low: number, high: number) => low + Math.random() * (high - low);

function petal(x: number, y: number, extra = false): Petal {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    fall: between(16, 34),
    drift: between(-26, -10),
    phase: between(0, 4),
    shape: Math.floor(between(0, SHAPES.length)),
    fill: FILLS[Math.floor(between(0, FILLS.length))],
    rest: null,
    extra,
  };
}

/** Blossom on the wind. It gives way to the pointer, scatters from a gust, and
 *  lies on the ground a moment before it goes. Still under reduced motion, and
 *  whenever the hero is out of sight. */
export function HeroPetals({ ref }: { ref: Ref<PetalsHandle> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const petalsRef = useRef<Petal[]>([]);
  const runningRef = useRef(false);

  useImperativeHandle(ref, () => ({
    gust(x, y, extra = 0) {
      if (!runningRef.current) return;
      const petals = petalsRef.current;
      for (let i = 0; i < extra && petals.length < MOST; i++) petals.push(petal(x, y, true));
      for (const one of petals) {
        const [dx, dy] = [one.x - x, one.y - y];
        const distance = Math.hypot(dx, dy);
        if (distance > REACH) continue;
        const angle = distance < 1 ? between(-Math.PI, 0) : Math.atan2(dy, dx);
        const push = (1 - distance / REACH) * between(180, 420);
        one.rest = null;
        one.vx += Math.cos(angle) * push;
        one.vy += Math.sin(angle) * push - 60;
      }
    },
    stir(x, y, dx, dy) {
      for (const one of petalsRef.current) {
        const near = 1 - Math.hypot(one.x - x, one.y - y) / 110;
        if (near <= 0) continue;
        one.rest = null;
        one.vx += dx * near * 5;
        one.vy += dy * near * 5;
      }
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let [width, height, frame, last] = [0, 0, 0, 0];
    let visible = false;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const wanted = width < 640 ? 7 : 16;
      const own = petalsRef.current.filter((one) => !one.extra).slice(0, wanted);
      while (own.length < wanted) own.push(petal(between(0, width), between(-height, height * 0.8)));
      petalsRef.current = own;
    };

    const draw = (now: number) => {
      // A tab left in the background should not come back to a storm.
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      context.clearRect(0, 0, width, height);

      petalsRef.current = petalsRef.current.flatMap((one) => {
        if (one.rest === null) {
          const air = Math.exp(-2.2 * seconds);
          one.vx *= air;
          one.vy *= air;
          one.phase += seconds * (1.6 + Math.hypot(one.vx, one.vy) / 40);
          one.x += (one.vx + one.drift + Math.sin(one.phase) * 14) * seconds;
          one.y += (one.vy + one.fall) * seconds;
          if (one.y >= height - CELL * 3) {
            one.y = height - CELL * 3;
            one.vx = one.vy = 0;
            one.rest = REST;
          }
        } else {
          one.rest -= seconds;
        }

        const gone = one.x < -20 || one.x > width + 60 || (one.rest !== null && one.rest <= 0);
        if (gone) return one.extra ? [] : [petal(between(0, width * 1.15), between(-120, -10))];

        // Held to the grid, so it moves the way the rest of the set is drawn.
        const [left, top] = [Math.round(one.x / CELL) * CELL, Math.round(one.y / CELL) * CELL];
        const turn = one.rest === null ? Math.floor(one.phase + one.shape) % SHAPES.length : 2;
        context.globalAlpha = one.rest !== null && one.rest < 0.6 ? 0.5 : 1;
        context.fillStyle = one.fill;
        for (const [x, y, length] of SHAPES[turn]) {
          context.fillRect(left + x * CELL, top + y * CELL, length * CELL, CELL);
        }
        return [one];
      });
      frame = requestAnimationFrame(draw);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      runningRef.current = visible && !still.matches;
      if (runningRef.current) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      } else if (still.matches) {
        context.clearRect(0, 0, width, height);
      }
    };

    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    sight.observe(canvas);
    still.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      sight.disconnect();
      still.removeEventListener("change", update);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full" />;
}
