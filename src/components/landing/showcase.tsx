"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { NavbarDemo } from "@/components/docs/demos/navbar-demo";
import { SocialsDemo } from "@/components/docs/demos/socials-demo";
import { WeatherWidgetDemo } from "@/components/docs/demos/weather-widget-demo";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { cn } from "@/lib/utils";
import { ButtonLink } from "./button-link";
import { Pixel, PixelIcon, type IconName } from "./pixel";
import type { SpriteName } from "./sprites";

interface Exhibit {
  id: string;
  label: string;
  icon: IconName;
  sprite: SpriteName;
  claim: string;
  figure: string;
  figureNote: string;
  line: string;
  caption: string;
  demo: React.ReactNode;
}

const EXHIBITS: Exhibit[] = [
  {
    id: "weather-widget",
    label: "Weather Widget",
    icon: "cloud",
    sprite: "wave",
    claim: "A halftone cloud, the temperature now, and the hours ahead.",
    figure: "GSAP",
    figureNote: "Only the digits that change will roll.",
    line: "Drawn dot by dot, and it thins out under your cursor.",
    caption: "Live component",
    demo: <WeatherWidgetDemo />,
  },
  {
    id: "navbar",
    label: "Navbar",
    icon: "bar",
    sprite: "torii",
    claim: "A header whose rule dips into a notch, then carries on.",
    figure: "SVG",
    figureNote: "The rule is a stroke, because a border cannot bend.",
    line: "One line, edge to edge, that makes room for your brand.",
    caption: "Live component",
    demo: (
      /* The navbar answers to the viewport, not its container, so on wide
         screens it is laid out at its natural width and scaled to fit. */
      <div className="md:[zoom:0.62]">
        <NavbarDemo />
      </div>
    ),
  },
  {
    id: "socials",
    label: "Socials",
    icon: "link",
    sprite: "fan",
    claim: "A rail of marks that spreads under the cursor.",
    figure: "2",
    figureNote: "Variants: outline and glass.",
    line: "Hover a mark. Its neighbours move aside and its name comes up.",
    caption: "Live component",
    demo: (
      <div className="rounded-md bg-background py-16 md:[zoom:0.8]">
        <SocialsDemo />
      </div>
    ),
  },
  {
    id: "mode-toggle",
    label: "Mode Toggle",
    icon: "moon",
    sprite: "lantern",
    claim: "Light to dark in a quarter turn.",
    figure: "0",
    figureNote: "Icon flashes on load. The class on the page picks the icon.",
    line: "This one is wired up. Press it and the whole page follows.",
    caption: "Live component",
    demo: (
      <div className="mx-auto grid size-40 place-items-center rounded-md bg-background">
        <ModeToggle className="scale-[2.25]" />
      </div>
    ),
  },
];

/** Vertical tabs over the real components, not pictures of them. */
export function Showcase() {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const groupId = useId();
  const exhibit = EXHIBITS[active];

  const onKeyDown = (event: KeyboardEvent) => {
    const last = EXHIBITS.length - 1;
    const next = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
  };

  return (
    <section aria-labelledby={`${groupId}-title`} className="border-b border-border">
      <div className="border-b border-border">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-5 px-4 py-8 lg:h-[133px] lg:px-10 lg:py-0">
          <h2
            id={`${groupId}-title`}
            className="font-display text-[34px] font-medium leading-none tracking-[-0.045em] lg:text-[44px]"
          >
            See Keizoku at work.
          </h2>
          <ButtonLink href="/docs/introduction">Read the introduction</ButtonLink>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] lg:px-10">
        <div className="lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:border-x lg:border-border">
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Components"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="grid grid-cols-2 border-border bg-muted lg:grid-cols-1 lg:border-r"
          >
            {EXHIBITS.map(({ id, label, icon }, index) => {
              const selected = index === active;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`${groupId}-${id}-tab`}
                  aria-selected={selected}
                  aria-controls={`${groupId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(index)}
                  className={cn(
                    "relative -outline-offset-2 focus-visible:z-10 flex flex-col justify-center gap-4 border-b border-border px-4 py-5 text-left transition-colors duration-[var(--k-dur-1)] max-lg:odd:border-r lg:gap-7 lg:px-10 lg:last:border-b-0",
                    "before:absolute before:inset-y-0 before:left-0 before:w-1 before:origin-top before:bg-[#ffaf02] before:transition-transform before:duration-[var(--k-dur-3)] before:ease-[var(--k-ease-travel)]",
                    selected
                      ? "bg-background text-foreground before:scale-y-100"
                      : "text-muted-foreground before:scale-y-0 hover:text-foreground",
                  )}
                >
                  <PixelIcon name={icon} className="h-4 self-start" />
                  <span className="font-display text-[18px] font-medium leading-tight tracking-[-0.02em] lg:text-[23px]">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            key={exhibit.id}
            role="tabpanel"
            id={`${groupId}-panel`}
            aria-labelledby={`${groupId}-${exhibit.id}-tab`}
            className="grid gap-4 p-4 md:grid-cols-[minmax(0,393fr)_minmax(0,528fr)] lg:min-h-[707px] lg:p-10"
          >
            <div className="grid gap-4 md:grid-rows-2">
              <div className="landing-wipe flex min-h-44 flex-col justify-between gap-8 border border-border p-6">
                <Pixel name={exhibit.sprite} className="h-9 w-auto self-start" />
                <p className="text-pretty font-display text-[20px] font-medium leading-[1.4] tracking-[-0.02em] lg:text-[23px] lg:leading-8">
                  {exhibit.claim}
                </p>
              </div>
              <div className="landing-wipe flex min-h-44 flex-col justify-between gap-8 border border-border p-6 [animation-delay:60ms]">
                <span className="font-display text-[48px] font-bold leading-none tracking-[-0.05em] text-[#1767cf] dark:text-[#6bb3ff]">
                  {exhibit.figure}
                </span>
                <p className="text-pretty font-display text-[20px] font-medium leading-[1.4] tracking-[-0.02em] lg:text-[23px] lg:leading-8">
                  {exhibit.figureNote}
                </p>
              </div>
            </div>

            <div className="landing-wipe relative isolate flex min-w-0 flex-col justify-between gap-6 overflow-hidden bg-[#1767cf] p-6 [animation-delay:120ms]">
              <PanelGround />
              <p className="text-pretty font-display text-[24px] font-medium leading-[1.33] tracking-[-0.025em] text-white lg:text-[30px] lg:leading-10">
                {exhibit.line}
              </p>
              <div className="min-w-0">{exhibit.demo}</div>
              <p className="text-[15px] text-white lg:text-[17px]">{exhibit.caption}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Pixel clouds behind the live component. */
function PanelGround() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 26 31"
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
      className="absolute inset-0 -z-10 size-full"
    >
      <path fill="#1d70da" d="M0 12h4v-2h6v2h5v3H0zM17 7h9v4H14V9h3z" />
      <path fill="#2a7de4" d="M0 24h3v-2h6v-2h7v3h5v-2h5v10H0z" />
      <path fill="#3587ea" d="M0 28h6v-2h8v2h7v-1h5v4H0z" />
    </svg>
  );
}
