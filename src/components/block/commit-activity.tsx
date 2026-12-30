"use client";

import * as React from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import { TRAVEL, canMove, u, useIsomorphicLayoutEffect } from "@/lib/widget";

/* Commits by day, three ways: flat, as blocks you can turn, and as a snake
 * game that plays itself, after github.com/Platane/snk.
 *
 * The board is one canvas over the card, and the three are one drawing. Flat is
 * the blocks seen from straight above with no height, so going from one to the
 * other is a matter of tipping them over. The snake is on the flat one.
 *
 * Measurements are on a card 422 wide, multiplied by `--u`. */

export type CommitView = "flat" | "3d" | "snake";

export interface CommitDay {
  /** As `2026-05-24`. */
  date: string;
  count: number;
}

export interface CommitActivityProps
  extends Omit<React.ComponentPropsWithoutRef<"section">, "title" | "children"> {
  /** Every day in order, with none left out. Keep it outside the component. */
  days: CommitDay[];
  title?: string;
  /** How it starts. */
  defaultView?: CommitView;
  onViewChange?: (view: CommitView) => void;
  /** Set false for no motion at all. */
  animated?: boolean;
}

/* ── The calendar ──────────────────────────────────────────────────────── */

const CARD = 422;
/** Where the first square goes. */
const LEFT = 42.3;
const RIGHT = 403.6;
const HEAD = 97;
const TOP = 14.3;
/** What the board stands in when it is tipped over. */
const TALL = 170;

/** None, then GitHub's four greens. */
const GREENS = ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"];
const INK = "#1f2328";
const PAPER = "#fdfdfd";

interface Calendar {
  counts: number[];
  levels: number[];
  /** Squares before the first day, when it is not a Sunday. */
  offset: number;
  weeks: number;
  pitch: number;
  /** How tall the graph is, and with room for the snake to go round it. */
  flat: number;
  roomy: number;
  busiest: number;
  total: number;
  active: number;
  streak: number;
  months: { week: number; name: string }[];
  names: string[];
}

const DAY = 86_400_000;
// UTC throughout, so a day is the same day on the server and everywhere else.
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const dayName = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const number = new Intl.NumberFormat("en-US");

function readCalendar(days: CommitDay[]): Calendar {
  const counts = days.map((day) => Math.max(0, day.count));
  const first = days.length ? Date.parse(`${days[0].date}T00:00:00Z`) : 0;
  const offset = days.length ? new Date(first).getUTCDay() : 0;
  const weeks = Math.max(1, Math.ceil((offset + days.length) / 7));
  // A few weeks do not need the whole width.
  const pitch = Math.min(20, (RIGHT - LEFT) / (weeks - 0.215));
  const busiest = Math.max(0, ...counts);
  let run = 0;
  let streak = 0;
  for (const count of counts) {
    run = count ? run + 1 : 0;
    streak = Math.max(streak, run);
  }
  const months: Calendar["months"] = [];
  let last = "";
  for (let week = 0; week < weeks; week += 1) {
    const name = monthName.format(first + (week * 7 - offset) * DAY);
    if (name !== last) months.push({ week, name });
    last = name;
  }
  return {
    counts,
    levels: counts.map((count) => (count ? Math.max(1, Math.ceil((count / busiest) * 4)) : 0)),
    offset,
    weeks,
    pitch,
    flat: TOP + pitch * 7 + 12,
    roomy: TOP + pitch * 9.8 + 12,
    busiest,
    total: counts.reduce((sum, count) => sum + count, 0),
    active: counts.filter(Boolean).length,
    streak,
    // Two names closer than this would run together.
    months: months.filter(({ week }, i) => !months[i + 1] || (months[i + 1].week - week) * pitch > 22),
    names: counts.map((_, i) => dayName.format(first + i * DAY)),
  };
}

/* ── The board ─────────────────────────────────────────────────────────── */

type Point = [number, number];
interface Cell {
  c: number;
  r: number;
}
interface Reading {
  count: number;
  label: string;
}

const HOME_YAW = -0.245;
const HOME_TILT = 0.93;

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Past the end and back a little. */
const settle = (t: number) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
const RGB = GREENS.map((hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)));
const shade = (level: number, light: number) =>
  `rgb(${RGB[level].map((part) => Math.round(clamp(part * light, 0, 255))).join(" ")})`;

/** GitHub's darkest green, one past the darkest square. */
const SNAKE = "#0e4429";
/** Seconds to go from one square to the next. */
const STEP = 0.1;
/** Four squares, each a little smaller than the one in front, as parts of the
 *  distance from one square to the next. */
const PARTS = [0, 1, 2, 3].map((i) => {
  const side = mix(0.6, 0.9, (1 - i / 4) ** 2);
  return { side, corner: Math.min(0.28, side / 3) };
});

/** A closed shape with its corners taken off. */
function trace(ctx: CanvasRenderingContext2D, points: Point[], radius: number) {
  const last = points[points.length - 1];
  ctx.beginPath();
  ctx.moveTo((last[0] + points[0][0]) / 2, (last[1] + points[0][1]) / 2);
  points.forEach((point, i) => {
    const next = points[(i + 1) % points.length];
    ctx.arcTo(point[0], point[1], next[0], next[1], radius);
  });
  ctx.closePath();
}

/* ── The way round ─────────────────────────────────────────────────────── */

const WAYS: Cell[] = [
  { c: 1, r: 0 },
  { c: 0, r: -1 },
  { c: -1, r: 0 },
  { c: 0, r: 1 },
];

/** Every square the snake goes through, from its place above the graph and back
 *  to it.
 *
 *  It clears the graph a shade at a time, lightest first, and a darker square
 *  is a wall until its turn comes. It cannot turn on itself, so it goes into a
 *  gap only if there is a way out as well. What it has to leave behind it comes
 *  back for with the next shade, as soon as that opens a way.
 *
 *  Four long, the only thing it can run into is its own neck: by the time it
 *  could reach its tail, the tail has gone. So where it is and which way it is
 *  going are all there is to know. */
function planRoute({ levels, offset, weeks }: Calendar): Cell[] {
  const left = new Map(levels.map((level, i) => [i + offset, level]));
  const wide = Math.max(weeks, 4);
  const onGraph = (c: number, r: number) => c >= 0 && c < weeks && r >= 0 && r < 7;
  const levelAt = (c: number, r: number) => (onGraph(c, r) ? (left.get(c * 7 + r) ?? 0) : 0);

  // A place and a direction, as one number. There is one square of floor all
  // round the graph.
  const encode = (c: number, r: number, way: number) => ((c + 1) * 9 + r + 1) * 4 + way;
  const read = (spot: number) => {
    const place = spot >> 2;
    return { c: Math.floor(place / 9) - 1, r: (place % 9) - 1, way: spot & 3 };
  };

  /** The nearest spot that will do. A `dear` square is gone through only when
   *  there is no way without it. */
  const search = (
    from: number,
    shade: number,
    wanted: (spot: number) => boolean,
    dear: (level: number) => boolean = () => false,
  ): number[] | null => {
    const before = new Map<number, number>();
    let now: [number, number][] = [[from, -1]];
    while (now.length) {
      const later: typeof now = [];
      for (let i = 0; i < now.length; i += 1) {
        const [spot, came] = now[i];
        if (before.has(spot)) continue;
        before.set(spot, came);
        if (came >= 0 && wanted(spot)) {
          const path: number[] = [];
          for (let at = spot; at !== from; at = before.get(at)!) path.unshift(at);
          return path;
        }
        const { c, r, way } = read(spot);
        WAYS.forEach((step, next) => {
          if (next === (way + 2) % 4) return;
          const [nc, nr] = [c + step.c, r + step.r];
          if (nc < -1 || nc > wide || nr < -1 || nr > 7) return;
          const level = levelAt(nc, nr);
          if (level > shade) return;
          const to = encode(nc, nr, next);
          if (!before.has(to)) (dear(level) ? later : now).push([to, spot]);
        });
      }
      now = later;
    }
    return null;
  };

  const route: Cell[] = [3, 2, 1, 0].map((c) => ({ c, r: -1 }));
  let spot = encode(0, -1, 2);
  const walk = (path: number[]) => {
    for (const at of path) {
      const { c, r } = read(at);
      route.push({ c, r });
      if (onGraph(c, r)) left.set(c * 7 + r, 0);
      spot = at;
    }
  };

  for (let shade = 1; shade <= 4; shade += 1) {
    const ways = new Map<number, boolean>();
    const hasWayOut = (at: number) => {
      let out = ways.get(at);
      if (out === undefined) {
        out = search(at, shade, (to) => !onGraph(read(to).c, read(to).r)) !== null;
        ways.set(at, out);
      }
      return out;
    };
    const level = (at: number) => levelAt(read(at).c, read(at).r);
    // First what was walled in before, going through as little of this shade as
    // it can, and then this shade.
    let path: number[] | null;
    while (
      (path = search(
        spot,
        shade,
        (at) => level(at) > 0 && level(at) < shade && hasWayOut(at),
        (there) => there === shade,
      ))
    )
      walk(path);
    while ((path = search(spot, shade, (at) => level(at) > 0 && hasWayOut(at)))) walk(path);
  }

  // Home, facing the way it set out.
  walk(search(spot, 4, (at) => read(at).c === 3 && read(at).r === -1 && read(at).way !== 0) ?? []);
  for (const c of [2, 1, 0]) route.push({ c, r: -1 });
  return route;
}

function createBoard(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  calendar: Calendar,
  still: boolean,
  onRead: (reading: Reading | null) => void,
) {
  const ctx = canvas.getContext("2d")!;
  const { counts, levels, offset, weeks, pitch, flat, roomy, busiest, months } = calendar;
  const size = pitch * 0.785;
  const midWeek = (weeks - 1) / 2;
  const family = getComputedStyle(canvas).fontFamily;

  /** What is tweened. `turn` is 0 flat and 1 tipped over; `rise` lifts the
   *  blocks, a week at a time; `snake` brings on the
   *  game: the room for it, the snake and what it has eaten. */
  const state = { turn: 0, rise: 0, yaw: HOME_YAW, tilt: HOME_TILT, snake: 0 };
  /** How much of each square is there, and how much there should be. */
  const amount: number[] = counts.map(() => (still ? 1 : 0));
  const aim: number[] = counts.map(() => 1);
  const wait = counts.map((_, i) => 0.15 + Math.floor((i + offset) / 7) * 0.022);
  const lit: number[] = counts.map(() => 0);
  const order = counts.map((_, i) => i);

  let view: CommitView = "flat";
  /** Where the snake goes. Worked out the first time it is wanted. */
  let route: Cell[] | null = null;
  /** How many squares along it is, and the last one it has eaten at. */
  let at = 0;
  let done = 0;
  /** What it has eaten, in order. */
  let eaten: number[] = [];
  let pause = 0;
  let hovered = -1;
  let previous = 0;
  let frame = 0;
  let visible = false;
  let holding = false;
  let k = 1;
  let ratio = 1;

  const indexOf = ({ c, r }: Cell) => {
    const i = c * 7 + r - offset;
    return c >= 0 && c < weeks && r >= 0 && r < 7 && i >= 0 && i < counts.length ? i : -1;
  };

  /* Seeing it */

  let cosYaw = 1;
  let sinYaw = 0;
  let cosTilt = 1;
  let sinTilt = 0;
  let zoom = 1;
  let midX = 0;
  let midY = 0;

  const aimCamera = () => {
    const { turn } = state;
    const yaw = state.yaw * turn;
    const tilt = state.tilt * turn;
    cosYaw = Math.cos(yaw);
    sinYaw = Math.sin(yaw);
    cosTilt = Math.cos(tilt);
    sinTilt = Math.sin(tilt);
    zoom = mix(1, 0.78, turn);
    midX = mix(LEFT + (pitch * (weeks - 1) + size) / 2, 211, turn);
    midY = HEAD + mix(TOP + (pitch * 6 + size) / 2, 100, turn);
  };

  /** From the board, measured from its middle, to the card. */
  const project = (x: number, y: number, z = 0): Point => {
    const across = x * cosYaw - y * sinYaw;
    const down = x * sinYaw + y * cosYaw;
    const near = down * sinTilt + z * cosTilt;
    const scale = (zoom * 900) / (900 - near);
    return [(midX + across * scale) * k, (midY + (down * cosTilt - z * sinTilt) * scale) * k];
  };
  const boardX = (c: number) => (c - midWeek) * pitch;
  const boardY = (r: number) => (r - 3) * pitch;

  const square = (x: number, y: number, half: number, z = 0): Point[] => [
    project(x - half, y - half, z),
    project(x + half, y - half, z),
    project(x + half, y + half, z),
    project(x - half, y + half, z),
  ];

  const drawBlock = (i: number) => {
    const cell = i + offset;
    const c = Math.floor(cell / 7);
    const x = boardX(c);
    const y = boardY(cell % 7);
    const level = levels[i];
    const there = amount[i];
    const corner = mix(mix(3, 1.9, state.snake), 1.1, state.turn) * (pitch / 14) * k;
    const half = (size / 2) * (1 + lit[i] * 0.1);

    // The empty square is always there, under whatever is on it.
    if (!level || there < 0.98) {
      trace(ctx, square(x, y, half), corner);
      ctx.fillStyle = GREENS[0];
      ctx.fill();
    }
    if (level && there > 0.02) {
      const lifted = settle(clamp((state.rise * 1.5 - c / weeks) / 0.5));
      const z = state.rise > 0 ? (counts[i] / busiest) * 50 * lifted * there : 0;
      const top = square(x, y, half * there, z);
      if (z > 0.1) {
        const base = square(x, y, half * there, 0);
        const sides: Point[] = [
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0],
        ];
        sides.forEach(([nx, ny], side) => {
          if (nx * sinYaw + ny * cosYaw <= 0) return;
          const next = (side + 1) % 4;
          ctx.beginPath();
          ctx.moveTo(...top[side]);
          ctx.lineTo(...top[next]);
          ctx.lineTo(...base[next]);
          ctx.lineTo(...base[side]);
          ctx.closePath();
          // Lit from the left.
          ctx.fillStyle = shade(level, 0.76 - 0.16 * (nx * cosYaw - ny * sinYaw));
          ctx.fill();
        });
      }
      trace(ctx, top, corner * Math.min(1, there));
      ctx.fillStyle = GREENS[level];
      ctx.fill();
    }
    if (lit[i] > 0.02) {
      trace(ctx, square(x, y, half + 0.9), corner * 1.25);
      ctx.globalAlpha = lit[i];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1 * k;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };

  /** Days that have not come yet, and the names round the edge. */
  const drawFurniture = () => {
    const shown = 1 - state.turn;
    if (shown > 0.02) {
      ctx.globalAlpha = shown;
      ctx.strokeStyle = "#d9dce0";
      ctx.lineWidth = 0.7 * k;
      ctx.setLineDash([1.6 * k, 1.8 * k]);
      for (let cell = offset + counts.length; cell < weeks * 7; cell += 1) {
        trace(ctx, square(boardX(Math.floor(cell / 7)), boardY(cell % 7), size / 2 - 0.4), 3 * (pitch / 14) * k);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    ctx.fillStyle = "#8b8d90";
    ctx.textBaseline = "middle";
    const type = Math.max(8, 8.5 / k);
    ctx.font = `400 ${type}px ${family}`;
    const write = (text: string, x: number, y: number) => {
      // Laid on the board, so it tips with it.
      const [ox, oy] = project(x, y);
      const [ax, ay] = project(x + 1, y);
      const [bx, by] = project(x, y + 1);
      ctx.save();
      ctx.transform(ax - ox, ay - oy, bx - ox, by - oy, ox, oy);
      ctx.fillText(text, 0, 0);
      ctx.restore();
    };
    // The snake goes round the outside, so the names make way.
    ctx.globalAlpha = mix(1, 0.75, state.turn) * (1 - state.snake);
    for (const { week, name } of months) write(name, boardX(week) - size / 2, boardY(0) - size / 2 - 9);
    ctx.globalAlpha = shown * (1 - state.snake);
    if (ctx.globalAlpha > 0.02) {
      ["Mon", "Wed", "Fri"].forEach((name, i) => write(name, boardX(0) - size / 2 - 23.3, boardY(i * 2 + 1)));
    }
    ctx.globalAlpha = 1;
  };

  /* The snake */

  const eatenSoFar = () => {
    const count = eaten.reduce((sum, i) => sum + counts[i], 0);
    onRead({ count, label: `Eaten of ${number.format(calendar.total)}` });
  };

  const moveSnake = (dt: number) => {
    if (pause > 0) {
      pause -= dt;
      return;
    }
    route ??= planRoute(calendar);
    at += dt / STEP;
    // The first four of the route are the snake itself, as it sets out.
    const lap = route.length - 4;
    while (done < Math.min(Math.floor(at), lap)) {
      done += 1;
      const i = indexOf(route[3 + done]);
      if (i < 0 || !counts[i] || !aim[i]) continue;
      // Gone the moment the head is on it.
      aim[i] = 0;
      amount[i] = 0;
      eaten.push(i);
      eatenSoFar();
    }
    if (at >= lap) {
      // Home, just as it set out, so it can go straight round again.
      at -= lap;
      done = 0;
      eaten = [];
      aim.fill(1);
      eatenSoFar();
    }
  };

  const drawSnake = () => {
    // One mark for each commit eaten, in its own shade, filling a line below.
    const all = levels.filter(Boolean).length;
    const from = boardX(0) - size / 2;
    const each = (pitch * (weeks - 1) + size) / all;
    const top = boardY(0) - size / 2 + pitch * 9;
    ctx.globalAlpha = state.snake;
    eaten.forEach((i, n) => {
      const [x, y] = project(from + n * each, top);
      // A little over, so that no gap shows between them.
      const over = n < eaten.length - 1 ? 0.5 : 0;
      ctx.fillStyle = GREENS[levels[i]];
      ctx.fillRect(x, y, (each + over) * k, size * k);
    });

    // Each square goes straight to where the one in front of it was.
    const step = Math.floor(at);
    const t = at - step;
    ctx.fillStyle = SNAKE;
    for (let i = PARTS.length - 1; i >= 0; i -= 1) {
      const here = route ? route[3 + step - i] : { c: i, r: -1 };
      const next = route?.[4 + step - i] ?? here;
      const x = boardX(mix(here.c, next.c, t));
      const y = boardY(mix(here.r, next.r, t));
      trace(ctx, square(x, y, (PARTS[i].side * pitch) / 2), PARTS[i].corner * pitch * k);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  /* Drawing it */

  const draw = () => {
    aimCamera();
    const tipped = mix(flat, TALL, state.turn);
    stage.style.height = u(mix(tipped, roomy, state.snake));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawFurniture();
    if (state.turn > 0) {
      // The far ones first, so that the near ones cover them.
      const depth = (i: number) =>
        boardX(Math.floor((i + offset) / 7)) * sinYaw + boardY((i + offset) % 7) * cosYaw;
      order.sort((a, b) => depth(a) - depth(b));
    }
    order.forEach(drawBlock);
    if (hovered >= 0) drawBlock(hovered);
    if (state.snake > 0.01) drawSnake();
  };

  /** One frame. Says whether there is another to come. */
  const advance = (dt: number) => {
    let busy = holding || gsap.isTweening(state);
    for (let i = 0; i < counts.length; i += 1) {
      if (wait[i] > 0) {
        wait[i] -= dt;
        busy = true;
      } else if (amount[i] !== aim[i]) {
        amount[i] = mix(amount[i], aim[i], 1 - Math.exp(-dt * (aim[i] ? 12 : 24)));
        if (Math.abs(amount[i] - aim[i]) < 0.005) amount[i] = aim[i];
        busy = true;
      }
      const glow = i === hovered ? 1 : 0;
      if (lit[i] !== glow) {
        // Quick to come and slow to go, which leaves a trail.
        lit[i] = mix(lit[i], glow, 1 - Math.exp(-dt * (glow ? 30 : 7)));
        if (Math.abs(lit[i] - glow) < 0.01) lit[i] = glow;
        busy = true;
      }
    }
    if (view === "snake") {
      moveSnake(dt);
      busy = true;
    }
    return busy;
  };

  const tick = (now: number) => {
    const busy = advance(Math.min(0.05, previous ? (now - previous) / 1000 : 0.016));
    previous = now;
    draw();
    frame = busy && visible ? requestAnimationFrame(tick) : 0;
    if (!frame) previous = 0;
  };
  const wake = () => {
    if (still) {
      lit.forEach((_, i) => (lit[i] = i === hovered ? 1 : 0));
      draw();
    } else if (visible && !frame) frame = requestAnimationFrame(tick);
  };

  const measure = () => {
    const box = canvas.getBoundingClientRect();
    if (!canvas.clientWidth) return;
    k = canvas.clientWidth / CARD;
    // Counts any zoom on the page, so it is sharp there too.
    ratio = Math.min(3, window.devicePixelRatio * (box.width / canvas.clientWidth || 1));
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    draw();
  };
  const resized = new ResizeObserver(measure);
  resized.observe(canvas);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
  });
  seen.observe(stage);
  let gone = false;
  document.fonts.ready.then(() => {
    if (!gone) wake();
  });

  return {
    show(next: CommitView) {
      if (next === view) return;
      view = next;
      hovered = -1;
      holding = false;
      gsap.killTweensOf(state);

      if (still) {
        const up = next === "3d" ? 1 : 0;
        Object.assign(state, { turn: up, rise: up, yaw: HOME_YAW, tilt: HOME_TILT, snake: 0 });
        aim.fill(1);
        amount.fill(1);
        eaten = [];
        at = 0;
        done = 0;
        if (next === "snake") {
          // A moment from the middle of a game.
          state.snake = 1;
          route ??= planRoute(calendar);
          moveSnake(Math.floor((route.length - 4) * 0.45) * STEP);
        }
        wake();
        return;
      }

      // What it had eaten comes back, a week after another.
      aim.forEach((there, i) => {
        if (there) return;
        aim[i] = 1;
        wait[i] = Math.floor((i + offset) / 7) * 0.012;
      });
      if (next !== "snake") gsap.to(state, { snake: 0, duration: 0.5, ease: "power2.out" });
      if (next === "3d") {
        // However far round it was left, it is upright from here.
        if (state.turn === 0) Object.assign(state, { yaw: HOME_YAW, tilt: HOME_TILT });
        gsap.to(state, { turn: 1, yaw: HOME_YAW, tilt: HOME_TILT, duration: 1, ease: TRAVEL });
        gsap.to(state, { rise: 1, duration: 1.3, delay: 0.5, ease: "none" });
      } else {
        gsap.to(state, { rise: 0, duration: 0.45 * state.rise, ease: "none" });
        gsap.to(state, { turn: 0, duration: 0.85 * state.turn, delay: 0.2 * state.rise, ease: TRAVEL });
      }
      if (next === "snake") {
        const flatten = 0.85 * state.turn + 0.2 * state.rise;
        pause = flatten + 0.9;
        at = 0;
        done = 0;
        eaten = [];
        gsap.to(state, { snake: 1, duration: 0.6, delay: flatten * 0.6, ease: TRAVEL });
      }
      wake();
    },
    /** Which day is under a place on the stage, or -1. */
    pick(clientX: number, clientY: number) {
      const box = canvas.getBoundingClientRect();
      const unit = box.width / CARD;
      const c = Math.floor(((clientX - box.left) / unit - LEFT + (pitch - size) / 2) / pitch);
      const r = Math.floor(((clientY - box.top) / unit - HEAD - TOP + (pitch - size) / 2) / pitch);
      return indexOf({ c, r });
    },
    point(i: number) {
      if (i === hovered) return;
      hovered = i;
      onRead(i < 0 ? null : { count: counts[i], label: calendar.names[i] });
      wake();
    },
    pointed: () => hovered,
    grab() {
      gsap.killTweensOf(state, "yaw,tilt");
      holding = true;
      wake();
    },
    /** Takes how far it was dragged, in the card's units. */
    drag(x: number, y: number) {
      state.yaw -= x * 0.0155;
      state.tilt = clamp(state.tilt - y * 0.006, 0.35, 1.25);
      wake();
    },
    /** Lets it go home, the short way round. */
    release() {
      holding = false;
      const home = HOME_YAW + Math.round((state.yaw - HOME_YAW) / (Math.PI * 2)) * Math.PI * 2;
      if (still) Object.assign(state, { yaw: HOME_YAW, tilt: HOME_TILT });
      else gsap.to(state, { yaw: home, tilt: HOME_TILT, duration: 1.1, ease: "power3.out", overwrite: "auto" });
      wake();
    },
    /** A step round, from the keyboard. It stays where it is put. */
    nudge(x: number, y: number) {
      if (state.turn < 1) return;
      const to = { yaw: state.yaw - x * 0.35, tilt: clamp(state.tilt - y * 0.15, 0.35, 1.25) };
      if (still) Object.assign(state, to);
      else gsap.to(state, { ...to, duration: 0.35, ease: "power2.out", overwrite: "auto" });
      wake();
    },
    days: counts.length,
    destroy() {
      gone = true;
      cancelAnimationFrame(frame);
      gsap.killTweensOf(state);
      resized.disconnect();
      seen.disconnect();
    },
  };
}

/* ── The card ──────────────────────────────────────────────────────────── */

const VIEWS: { id: CommitView; label: string; left: number; width: number }[] = [
  { id: "flat", label: "Flat", left: 2.5, width: 35 },
  { id: "3d", label: "3D", left: 37.5, width: 31 },
  { id: "snake", label: "Snake", left: 68.5, width: 43 },
];

const HINTS: Record<CommitView, string> = {
  flat: "Commits by day. The arrow keys go from day to day.",
  "3d": "Commits by day, as blocks. The arrow keys turn them.",
  snake: "A snake eating the commits, lightest first.",
};

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const LABELS = 'var(--font-ibm-plex-sans, "IBM Plex Sans"), ui-sans-serif, system-ui, sans-serif';
const FIGURES = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';
/** Scales with the card, but never so small that it cannot be read. */
const type = (units: number, least: number) => `max(${least}px, ${u(units)})`;

export function CommitActivity({
  days,
  title = "Activity",
  defaultView = "flat",
  onViewChange,
  animated = true,
  className,
  ...props
}: CommitActivityProps) {
  const calendar = React.useMemo(() => readCalendar(days), [days]);
  const [view, setView] = React.useState<CommitView>(defaultView);
  const [reading, setReading] = React.useState<Reading | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const board = React.useRef<ReturnType<typeof createBoard> | null>(null);
  const drag = React.useRef<{ x: number; y: number } | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!canvasRef.current || !stageRef.current) return;
    const made = createBoard(canvasRef.current, stageRef.current, calendar, !canMove(animated), setReading);
    board.current = made;
    return () => {
      made.destroy();
      board.current = null;
    };
  }, [calendar, animated]);

  // After the one above, so a new board is put into the view that is chosen.
  useIsomorphicLayoutEffect(() => {
    board.current?.show(view);
  }, [view, calendar, animated]);

  const choose = (next: CommitView) => {
    if (next === view) return;
    setReading(null);
    setView(next);
    onViewChange?.(next);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (view === "flat") board.current?.point(board.current.pick(event.clientX, event.clientY));
    if (view !== "3d" || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY };
    board.current?.grab();
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (view === "flat") board.current?.point(board.current.pick(event.clientX, event.clientY));
    if (!drag.current) return;
    const unit = event.currentTarget.getBoundingClientRect().width / CARD;
    board.current?.drag((event.clientX - drag.current.x) / unit, (event.clientY - drag.current.y) / unit);
    drag.current = { x: event.clientX, y: event.clientY };
  };
  const letGo = () => {
    if (!drag.current) return;
    drag.current = null;
    board.current?.release();
  };
  const lookAway = () => {
    if (view === "flat") board.current?.point(-1);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    const made = board.current;
    if (!arrow || !made || view === "snake") return;
    event.preventDefault();
    const [x, y] = arrow;
    if (view === "3d") made.nudge(x, y);
    else {
      const from = made.pointed();
      const to = from < 0 ? made.days - 1 : from + x * 7 + y;
      if (to >= 0 && to < made.days) made.point(to);
    }
  };

  const shown = VIEWS.find(({ id }) => id === view)!;
  const count = reading ? reading.count : calendar.total;
  const stats = [
    ["Active days", number.format(calendar.active)],
    ["Busiest day", number.format(calendar.busiest)],
    ["Longest streak", `${number.format(calendar.streak)}d`],
  ];

  return (
    <section
      aria-label={title}
      className={cn("grid place-items-center bg-[#f0f0ee] px-4 py-14", className)}
      {...props}
    >
      <div className="@container w-full max-w-[640px]">
        <div
          className="relative overflow-hidden text-[#0b0c0d]"
          style={
            {
              "--u": `calc(100cqi / ${CARD})`,
              borderRadius: u(18),
              padding: `0 ${u(18.8)} ${u(19)}`,
              background: PAPER,
              boxShadow: `0 0 0 1px rgb(20 22 24 / .035), 0 ${u(3)} ${u(8)} rgb(20 22 24 / .03), 0 ${u(16)} ${u(36)} rgb(20 22 24 / .07)`,
              fontFamily: LABELS,
            } as React.CSSProperties
          }
        >
          <header className="relative z-10" style={{ height: u(HEAD), paddingTop: u(18.5) }}>
            <h2 className="text-[#85878a]" style={{ fontSize: type(10.2, 11), lineHeight: u(14) }}>
              {title}
            </h2>
            <p aria-live={view === "snake" ? "off" : "polite"}>
              <span className="flex items-baseline" style={{ gap: u(5), height: u(30) }}>
                <span
                  className="tabular-nums"
                  style={{ fontFamily: FIGURES, fontSize: u(23), fontWeight: 600, letterSpacing: "-.02em", lineHeight: u(30) }}
                >
                  {number.format(count)}
                </span>{" "}
                <span className="text-[#85878a]" style={{ fontSize: type(11.2, 12) }}>
                  {count === 1 ? "commit" : "commits"}
                </span>
              </span>{" "}
              <span className="block text-[#85878a]" style={{ fontSize: type(9.8, 10.5), lineHeight: u(14) }}>
                {reading?.label ?? `Last ${calendar.weeks} weeks`}
              </span>
            </p>
            <div
              role="group"
              aria-label="View"
              className="absolute right-0 rounded-full bg-[#f1f1f1]"
              style={{ top: u(18.5), width: u(114), height: u(27) }}
            >
              <span
                aria-hidden
                className="absolute rounded-full bg-[#0e0f0d]"
                style={{
                  top: u(2.5),
                  height: u(22),
                  left: u(shown.left),
                  width: u(shown.width),
                  transition: animated
                    ? "left var(--k-dur-3) var(--k-ease-travel), width var(--k-dur-3) var(--k-ease-travel)"
                    : undefined,
                }}
              />
              {VIEWS.map(({ id, label, left, width }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === view}
                  onClick={() => choose(id)}
                  className={cn(
                    "absolute cursor-pointer rounded-full font-semibold transition-colors duration-[var(--k-dur-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e0f0d]",
                    id === view ? "text-white" : "text-[#0e0f0d] hover:text-[#6b6d70]",
                  )}
                  style={{ top: u(2.5), height: u(22), left: u(left), width: u(width), fontSize: type(9.6, 10) }}
                >
                  {label}
                </button>
              ))}
            </div>
          </header>

          {/* The canvas is as big as the card, so that a block turned on end
              can go over the figures. This is where it is held. */}
          <div
            ref={stageRef}
            role="application"
            aria-label={HINTS[view]}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={letGo}
            onPointerCancel={letGo}
            onPointerLeave={lookAway}
            onKeyDown={onKeyDown}
            onBlur={lookAway}
            className={cn(
              "relative z-10 select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0e0f0d]",
              view === "3d" && "cursor-grab touch-pan-y active:cursor-grabbing",
            )}
            style={{ height: u({ flat: calendar.flat, "3d": TALL, snake: calendar.roomy }[defaultView]), margin: `0 ${u(-18.8)}`, borderRadius: u(8) }}
          />

          <dl className="grid grid-cols-3" style={{ gap: u(6.4), marginTop: u(3) }}>
            {stats.map(([label, value]) => (
              <div key={label} className="bg-[#f3f3f3]" style={{ height: u(53), padding: `${u(8.5)} ${u(9.5)}`, borderRadius: u(11) }}>
                <dt className="truncate text-[#85878a]" style={{ fontSize: type(9, 10), lineHeight: u(13) }}>
                  {label}
                </dt>
                <dd className="tabular-nums" style={{ fontFamily: FIGURES, fontSize: u(16), fontWeight: 600, lineHeight: u(24), letterSpacing: "-.01em" }}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <canvas
            ref={canvasRef}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-20 w-full"
            style={{ height: u(HEAD + Math.max(TALL, calendar.roomy) + 80) }}
          />
        </div>
      </div>
    </section>
  );
}
