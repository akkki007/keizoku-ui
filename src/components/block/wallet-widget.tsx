"use client";

import * as React from "react";
import gsap from "gsap";
import {
  canMove,
  INNER_OUTLINE,
  INSET,
  OUTLINE,
  rollIn,
  RollingText,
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

/* A wallet at a glance: what is in it, what it did today, and the two things
 * done with it most.
 *
 * Point at a coin and the whole readout becomes that coin's: the digits roll
 * to its balance and the coins after it slide clear. Leave and they roll back
 * to the total. A new balance arrives the same way, so a price feed can drive
 * the widget with nothing but props. */

export interface Coin {
  name: string;
  /** Held in this coin, in the display currency. */
  balance: number;
  /** Today's movement. Negative for a loss. */
  change: number;
  /** Fills a disc: 51.6 by 51.6 on the widget's 450-unit square. */
  mark: React.ReactNode;
}

const COINS = { y: 79.7, size: 51.6, pitch: 39.8, open: 18, gap: 2.2 };

function buildMotion(root: HTMLElement): WidgetMotion {
  const intro = gsap
    .timeline({ defaults: { ease: TRAVEL } })
    // Dealt out from a single stack in the middle.
    .from(
      "[data-deal]",
      {
        x: (index: number, coin: HTMLElement, all: HTMLElement[]) =>
          ((all.length - 1) / 2 - index) * (COINS.pitch / COINS.size) * coin.offsetWidth,
        duration: 0.8,
      },
      0,
    )
    .add(rollIn(root), 0.15)
    .fromTo("[data-change]", WIPE, { ...WIPED, duration: 0.64 }, 0.8)
    .from("[data-across]", { scaleX: 0, duration: 0.64, ease: "none" }, 0.7)
    .from("[data-down]", { scaleY: 0, duration: 0.32, ease: "none" }, 1.15)
    .from("[data-tool]", { clipPath: "inset(0% 100% 0% 0%)", duration: 0.5, stagger: 0.1, clearProps: "clipPath" }, 1.1);
  return { intro };
}

/** The arrow leaves through the top of its box and comes back up from below,
 *  onto the line it left from. */
function launch(arrow: Element) {
  return gsap
    .timeline()
    .to(arrow, { y: -36, duration: 0.2, ease: "power2.in" })
    .set(arrow, { y: 32 })
    .to(arrow, { y: 0, duration: 0.32, ease: "power2.out" });
}

export interface WalletWidgetProps
  extends Omit<React.ComponentPropsWithoutRef<"section">, "children" | "onChange"> {
  coins: Coin[];
  /** Total shown at rest. Defaults to the sum of the coins. */
  balance?: number;
  /** Today's movement. Defaults to the sum of the coins'. */
  change?: number;
  /** Set before every amount. */
  currency?: string;
  onSwap?: () => void;
  onSend?: () => void;
  /** Set false for the still frame. */
  animated?: boolean;
}

const SANS = 'var(--font-instrument-sans, "Instrument Sans"), ui-sans-serif, system-ui, sans-serif';

const money = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const sum = (coins: Coin[], key: "balance" | "change") =>
  coins.reduce((total, coin) => total + coin[key], 0);

export function WalletWidget({
  coins,
  balance = sum(coins, "balance"),
  change = sum(coins, "change"),
  currency = "$",
  onSwap,
  onSend,
  animated = true,
  ...props
}: WalletWidgetProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState<number | null>(null);
  const [turns, setTurns] = React.useState(0);

  useWidgetMotion(rootRef, animated, buildMotion);

  const shown = open === null ? { balance, change } : coins[open];
  const [whole, cents] = money.format(shown.balance).split(".");
  const first = (SIZE - (coins.length - 1) * COINS.pitch) / 2;

  const send = (event: React.PointerEvent<HTMLElement>) => {
    const arrow = event.currentTarget.querySelector("[data-arrow]");
    if (arrow && canMove(animated) && !gsap.isTweening(arrow)) launch(arrow);
  };

  const toolClass =
    "group/tool absolute flex cursor-pointer items-center text-white outline-offset-[-4px] transition-colors duration-[var(--k-dur-1)] hover:bg-white/[0.045] active:bg-white/10 focus-visible:outline-2 focus-visible:outline-white";
  const toolText: React.CSSProperties = {
    fontFamily: SANS,
    fontSize: u(34.6),
    fontWeight: 425,
    fontStretch: "98%",
    letterSpacing: "-0.0225em",
  };

  return (
    <WidgetFrame rootRef={rootRef} animated={animated} aria-label="Wallet" {...props}>
      {/* The frame, lit from above. */}
      <Plate />

      <WidgetSurface inset={INSET} className="bg-[#252525] text-white">
        {/* Back on the 450-unit square. */}
        <div className="absolute" style={{ inset: u(-INSET) }}>
          <div onPointerLeave={() => setOpen(null)}>
            {coins.map((coin, index) => (
              <div
                key={coin.name}
                className="absolute transition-transform duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)]"
                style={{
                  left: u(first + index * COINS.pitch - COINS.size / 2),
                  top: u(COINS.y - COINS.size / 2),
                  width: u(COINS.size),
                  height: u(COINS.size),
                  transform: `translateX(${open !== null && index > open ? (COINS.open / COINS.size) * 100 : 0}%)`,
                }}
              >
                <button
                  data-deal
                  type="button"
                  aria-label={`${coin.name}, ${currency}${money.format(coin.balance)}`}
                  onPointerEnter={() => setOpen(index)}
                  onFocus={() => setOpen(index)}
                  onBlur={() => setOpen(null)}
                  onClick={() => setOpen(index)}
                  className="block size-full cursor-default rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-white"
                  style={index ? { boxShadow: `0 0 0 ${u(COINS.gap)} #252525` } : undefined}
                >
                  {coin.mark}
                </button>
              </div>
            ))}
          </div>

          <div
            className="absolute inset-x-0 whitespace-nowrap text-center leading-none"
            style={{
              top: u(158),
              fontFamily: SANS,
              fontSize: u(67.1),
              fontWeight: 640,
              fontStretch: "97%",
              letterSpacing: "-0.0265em",
            }}
          >
            <RollingText text={`${currency}${whole}.`} />
            <span style={{ fontSize: "0.6475em", letterSpacing: "-0.0425em" }}>
              <RollingText text={cents} />
            </span>
          </div>

          <div
            data-change
            className="absolute inset-x-0 whitespace-nowrap text-center leading-none transition-colors duration-[var(--k-dur-2)]"
            style={{
              top: u(241.5),
              fontFamily: SANS,
              fontSize: u(34.2),
              fontWeight: 400,
              fontStretch: "98%",
              letterSpacing: "-0.0165em",
              color: shown.change < 0 ? "#ff9180" : "#9dff85",
            }}
          >
            <RollingText
              text={`${shown.change < 0 ? "−" : "+"} ${currency}${money.format(Math.abs(shown.change))}`}
            />
          </div>

          <span
            data-across
            aria-hidden
            className="absolute bg-[#363636]"
            style={{ left: u(32.3), top: u(314.6), width: u(385.4), height: `max(1px, ${u(1.6)})` }}
          />
          <span
            data-down
            aria-hidden
            className="absolute origin-top bg-[#3a3a3a]"
            style={{ left: u(225.9), top: u(349), width: `max(1px, ${u(1.7)})`, height: u(65) }}
          />

          <button
            data-tool
            type="button"
            onClick={() => {
              setTurns(turns + 1);
              onSwap?.();
            }}
            className={toolClass}
            style={{ left: 0, top: u(316.2), width: u(225.4), height: u(121.8), ...toolText }}
          >
            <svg
              aria-hidden
              viewBox="-21 -21 42 42"
              className="absolute transition-transform duration-[var(--k-dur-draw)] ease-[var(--k-ease-travel)] group-hover/tool:rotate-180"
              style={{ left: u(48.7), top: u(39.7), width: u(40), height: u(40) }}
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Pointing turns it halfway; each press adds a full turn. */}
              <g
                className="transition-transform duration-[var(--k-dur-draw)] ease-[var(--k-ease-travel)]"
                style={{ transform: `rotate(${turns * 360}deg)` }}
              >
                <path d="M-15.7-3.6C-14-11.4-7.6-16.4 0-16.4 7.6-16.4 13.6-12 17.4-5M17.8-15.1V-5.1H7.9" />
                <path d="M15.7 3.6C14 11.4 7.6 16.4 0 16.4-7.6 16.4-13.6 12-17.4 5M-17.8 15.1V5.1H-7.9" />
              </g>
            </svg>
            <span className="absolute leading-none" style={{ left: u(102.8), top: u(44.4) }}>
              Swap
            </span>
          </button>
          <button
            data-tool
            type="button"
            onClick={onSend}
            onPointerEnter={send}
            className={toolClass}
            style={{ left: u(227.1), top: u(316.2), width: u(222.9), height: u(121.8), ...toolText }}
          >
            <svg
              aria-hidden
              viewBox="0 0 40 40"
              className="absolute overflow-visible"
              style={{ left: u(34.9), top: u(39.7), width: u(40), height: u(40) }}
              fill="none"
              stroke="currentColor"
              strokeWidth={2.3}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <svg x={0} y={0} width={40} height={32} viewBox="0 0 40 32" overflow="hidden">
                <path data-arrow d="M20 28.6V4.8M12.6 12.2 20 4.6 27.4 12.2" />
              </svg>
              <path d="M7.7 35.3H32.3" />
            </svg>
            <span className="absolute leading-none" style={{ left: u(89.6), top: u(44.4) }}>
              Send
            </span>
          </button>
        </div>
      </WidgetSurface>

      {/* The bezel, over everything it holds. */}
      <svg
        aria-hidden
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="pointer-events-none absolute inset-0 size-full"
      >
        <path
          d={INNER_OUTLINE}
          transform="translate(12.7 12.7) scale(0.9967)"
          fill="none"
          stroke="#6d6d6d"
          strokeWidth={2.7}
        />
      </svg>
    </WidgetFrame>
  );
}

function Plate() {
  const id = React.useId();
  return (
    <svg aria-hidden viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 size-full">
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.1" stopColor="#ececec" />
        <stop offset="0.4" stopColor="#e4e4e4" />
        <stop offset="0.74" stopColor="#dbdbdb" />
        <stop offset="0.8" stopColor="#d2d2d2" />
        <stop offset="0.88" stopColor="#c1c1c1" />
        <stop offset="0.94" stopColor="#bdbdbd" />
      </linearGradient>
      <path d={OUTLINE} fill={`url(#${id})`} />
    </svg>
  );
}

/* ── Marks ─────────────────────────────────────────────────────────────── */

/* Third-party marks, for the coins they stand for. Any node that fills the
   disc works as a `mark`. */

function Disc({ fill, children }: { fill: string; children: React.ReactNode }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="block size-full">
      <circle cx={16} cy={16} r={16} fill={fill} />
      {children}
    </svg>
  );
}

export function BitcoinMark() {
  return (
    <Disc fill="#f7931a">
      <path fill="#fff" d="M23.189 14.02c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783L15.596 6l-.708 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.533 2.147-4.148.986-5.32.695l.95-3.805c1.172.293 4.929.872 4.37 3.11zm.535-5.569c-.487 1.953-3.495.96-4.47.717l.86-3.45c.975.243 4.118.696 3.61 2.733z" />
    </Disc>
  );
}

export function BnbMark() {
  return (
    <Disc fill="#f3b70e">
      <path fill="#fff" transform="translate(16 16) scale(0.91) translate(-12 -12)" d="M5.631 3.676 12.001 0l6.367 3.676-2.34 1.358L12 2.716 7.972 5.034l-2.34-1.358Zm12.737 4.636-2.34-1.358L12 9.272 7.972 6.954l-2.34 1.358v2.716l4.026 2.318v4.636L12 19.341l2.341-1.359v-4.636l4.027-2.318V8.312Zm0 7.352v-2.716l-2.34 1.358v2.716l2.34-1.358Zm1.663.96-4.027 2.318v2.717l6.368-3.677V10.63l-2.34 1.358v4.636Zm-2.34-10.63 2.34 1.358v2.716l2.341-1.358V5.994l-2.34-1.358-2.342 1.358ZM9.657 19.926v2.716L12 24l2.341-1.358v-2.716l-2.34 1.358-2.343-1.358Zm-4.027-4.262 2.341 1.358v-2.716l-2.34-1.358v2.716Zm4.027-9.67L12 7.352l2.341-1.358-2.34-1.358-2.343 1.358Zm-5.69 1.358L6.31 5.994 3.968 4.636l-2.34 1.358V8.71l2.34 1.358V7.352Zm0 4.636-2.34-1.358v7.352l6.368 3.677v-2.717l-4.028-2.318v-4.636Z" />
    </Disc>
  );
}

export function UsdcMark() {
  return (
    <Disc fill="#2f73cb">
      <g fill="#fff" transform="translate(16 16) scale(1.1) translate(-16 -16)">
        <path d="M20.022 18.124c0-2.124-1.28-2.852-3.84-3.156-1.828-.243-2.193-.728-2.193-1.578 0-.85.61-1.396 1.828-1.396 1.097 0 1.707.364 2.011 1.275a.458.458 0 00.427.303h.975a.416.416 0 00.427-.425v-.06a3.04 3.04 0 00-2.743-2.489V9.142c0-.243-.183-.425-.487-.486h-.915c-.243 0-.426.182-.487.486v1.396c-1.829.242-2.986 1.456-2.986 2.974 0 2.002 1.218 2.791 3.778 3.095 1.707.303 2.255.668 2.255 1.639 0 .97-.853 1.638-2.011 1.638-1.585 0-2.133-.667-2.316-1.578-.06-.242-.244-.364-.427-.364h-1.036a.416.416 0 00-.426.425v.06c.243 1.518 1.219 2.61 3.23 2.914v1.457c0 .242.183.425.487.485h.915c.243 0 .426-.182.487-.485V21.34c1.829-.303 3.047-1.578 3.047-3.217z" />
        <path d="M12.892 24.497c-4.754-1.7-7.192-6.98-5.424-11.653.914-2.55 2.925-4.491 5.424-5.402.244-.121.365-.303.365-.607v-.85c0-.242-.121-.424-.365-.485-.061 0-.183 0-.244.06a10.895 10.895 0 00-7.13 13.717c1.096 3.4 3.717 6.01 7.13 7.102.244.121.488 0 .548-.243.061-.06.061-.122.061-.243v-.85c0-.182-.182-.424-.365-.546zm6.46-18.936c-.244-.122-.488 0-.548.242-.061.061-.061.122-.061.243v.85c0 .243.182.485.365.607 4.754 1.7 7.192 6.98 5.424 11.653-.914 2.55-2.925 4.491-5.424 5.402-.244.121-.365.303-.365.607v.85c0 .242.121.424.365.485.061 0 .183 0 .244-.06a10.895 10.895 0 007.13-13.717c-1.096-3.46-3.778-6.07-7.13-7.162z" />
      </g>
    </Disc>
  );
}

export function EthereumMark() {
  return (
    <Disc fill="#8389b3">
      <path fill="#f7f7f8" d="M16 4 8.6 16.2 16 12.9Z" />
      <path fill="#e6e6ea" d="M16 4V12.9L23.4 16.2Z" />
      <path fill="#ededf0" d="M8.6 16.2 16 20.6V12.9Z" />
      <path fill="#e0e0e6" d="M16 20.6 23.4 16.2 16 12.9Z" />
      <path fill="#fbfbfb" d="M8.6 17.6 16 28V22Z" />
      <path fill="#e4e4e9" d="M16 28V22L23.4 17.6Z" />
    </Disc>
  );
}
