"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* A postcard: what it was like, when, and a window onto it.
 *
 * Measured on a drawing 560 units wide where the prose is 22, and written in
 * ems of the root, so one font size scales the card. The picture is a little
 * larger than its window and leans after the pointer. */

const e = (units: number) => `${units / 22}em`;

export interface PlaceCardProps extends Omit<React.ComponentPropsWithoutRef<"article">, "title"> {
  title: string;
  description: string;
  /** Picture of the place. */
  image: string;
  imageAlt: string;
  /** The dark label, top left. */
  tag?: string;
  /** Three letters: "JAN". */
  month?: string;
  day?: string | number;
  place?: string;
  region?: string;
  /** Makes the whole card a link. */
  href?: string;
}

/** Continuous corners where the browser draws them, round ones elsewhere. */
const SQUIRCLE = { cornerShape: "superellipse(1.25)" } as React.CSSProperties;

const SANS = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';

export function PlaceCard({
  title,
  description,
  image,
  imageAlt,
  tag,
  month,
  day,
  place,
  region,
  href,
  className,
  style,
  ...props
}: PlaceCardProps) {
  const pictureRef = React.useRef<HTMLImageElement>(null);

  const lean = (event: React.PointerEvent<HTMLElement>) => {
    const picture = pictureRef.current;
    if (!picture || event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    picture.style.translate = `${(-x * 3).toFixed(2)}% ${(-y * 3).toFixed(2)}%`;
  };
  const settle = () => {
    if (pictureRef.current) pictureRef.current.style.translate = "";
  };

  return (
    <article
      onPointerMove={lean}
      onPointerLeave={settle}
      className={cn(
        "group/card relative flex w-[25.455em] max-w-full flex-col bg-white text-[16px] leading-none has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-[#444]",
        className,
      )}
      style={{
        fontFamily: SANS,
        padding: e(24),
        borderRadius: e(70),
        ...SQUIRCLE,
        boxShadow: `0 ${e(6)} ${e(84)} rgb(40 38 44 / 0.17), 0 ${e(84)} ${e(90)} ${e(-62)} rgb(74 58 78 / 0.54)`,
        ...style,
      }}
      {...props}
    >
      <div style={{ paddingInline: e(24), paddingTop: e(25) }}>
        <div className="flex items-center justify-between" style={{ height: e(38.5) }}>
          {tag && (
            <span
              className="flex h-full items-center whitespace-nowrap text-white"
              style={{
                background: "#333",
                borderRadius: e(10),
                paddingInline: e(18),
                boxShadow: `inset ${e(1.6)} ${e(1.6)} ${e(2.4)} rgb(255 255 255 / 0.34), inset ${e(-1.2)} ${e(-1.2)} ${e(2.4)} rgb(255 255 255 / 0.12), 0 ${e(1.5)} ${e(3)} rgb(0 0 0 / 0.38)`,
              }}
            >
              <span style={{ fontSize: `${17 / 22}em`, letterSpacing: "-0.062em" }}>{tag}</span>
            </span>
          )}
          {month !== undefined && day !== undefined && (
            <time
              className="ml-auto flex items-stretch bg-[#333] text-white"
              style={{
                height: e(38),
                borderRadius: e(10),
                padding: e(3),
                boxShadow: `0 ${e(4)} ${e(9)} rgb(0 0 0 / 0.16)`,
              }}
            >
              <span className="grid place-items-center" style={{ width: e(48) }}>
                <span
                  style={{
                    fontSize: `${13.6 / 22}em`,
                    letterSpacing: "-0.035em",
                    paddingLeft: "0.35em",
                  }}
                >
                  {month}
                </span>
              </span>
              <span
                className="grid place-items-center bg-white text-[#333]"
                style={{ width: e(55.7), borderRadius: e(8.5) }}
              >
                <span style={{ fontSize: `${14 / 22}em`, letterSpacing: "0", fontWeight: 450 }}>
                  {day}
                </span>
              </span>
            </time>
          )}
        </div>

        <h3
          className="m-0 text-[#4a4a4a]"
          style={{
            marginTop: `${29 / 38}em`,
            fontSize: `${38 / 22}em`,
            fontWeight: 400,
            letterSpacing: "-0.0275em",
            lineHeight: `${46 / 38}em`,
          }}
        >
          {href ? (
            <a
              href={href}
              className="text-inherit no-underline outline-none after:absolute after:inset-0 after:z-10"
              style={{ borderRadius: "inherit" }}
            >
              {title}
            </a>
          ) : (
            title
          )}
        </h3>
        <div
          className="m-0 text-[#b2b2b2]"
          style={{
            marginTop: e(12.5),
            fontSize: `${23 / 22}em`,
            letterSpacing: "-0.045em",
            lineHeight: `${32 / 23}em`,
          }}
        >
          {description}
        </div>
      </div>

      <div
        className="relative mt-auto overflow-hidden bg-[#26331f]"
        style={{ marginTop: e(32.5), height: e(371.5), borderRadius: e(56), ...SQUIRCLE }}
      >
        <img
          ref={pictureRef}
          src={image}
          alt={imageAlt}
          className="absolute inset-[-3%] h-[106%] w-[106%] max-w-none object-cover transition-[translate,scale] duration-[600ms] ease-out group-hover/card:scale-[1.03] motion-reduce:translate-none! motion-reduce:scale-100! motion-reduce:transition-none"
        />
        {(place || region) && (
          <>
            {/* Enough shade for white type on any picture. */}
            <span
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(20deg,rgb(0_0_0/0.34),transparent_46%)]"
            />
            <div
              className="absolute text-white"
              style={{ left: e(35), bottom: e(42), letterSpacing: "-0.018em" }}
            >
              {place && (
                <div className="flex items-center" style={{ height: e(32), gap: e(6.5) }}>
                  <svg
                    aria-hidden
                    viewBox="0 0 18 22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    className="transition-transform duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)] group-hover/card:-translate-y-[12%] motion-reduce:transform-none"
                    style={{ width: e(18), height: e(22) }}
                  >
                    <path
                      d="M9 21C5.4 17.3 1 13.3 1 8.9a8 8 0 0 1 16 0C17 13.3 12.6 17.3 9 21Z"
                      strokeLinejoin="round"
                    />
                    <circle cx={9} cy={8.9} r={2.9} />
                  </svg>
                  <span>{place}</span>
                </div>
              )}
              {region && <div style={{ paddingLeft: e(1), lineHeight: e(32) }}>{region}</div>}
            </div>
          </>
        )}
      </div>
    </article>
  );
}
