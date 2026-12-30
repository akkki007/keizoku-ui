import Link from "next/link";
import { site } from "@/lib/site";
import { BRAND_MARKS } from "./brand-marks";
import { Pixel, PixelIcon } from "./pixel";
import { PALETTE } from "./sprites";
import { ThemeSwitch } from "./theme-switch";

const COLUMNS = [
  {
    title: "Build with it",
    links: [
      { label: "Introduction", href: "/docs/introduction" },
      { label: "Installation", href: "/docs/installation" },
      { label: "Manual setup", href: "/docs/manual-setup" },
      { label: "MCP server", href: "/docs/mcp" },
      { label: "Theming", href: "/docs/theming" },
    ],
  },
  {
    title: "Components",
    links: [
      { label: "All components", href: "/docs/components" },
      { label: "Effort Slider", href: "/docs/effort-slider" },
      { label: "Socials", href: "/docs/socials" },
      { label: "Weather Widget", href: "/docs/weather-widget" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "Source", href: site.repository },
      { label: "Issues", href: `${site.repository}/issues` },
      { label: "License", href: `${site.repository}/blob/main/LICENSE` },
    ],
  },
];

const STRIPES = ["#f58517", "#f65f3b", "#dd2211", "#c0132d"];

/* The daruma reduced to one ink. Light theme only: with a dark face it reads
   as a skull, so the dark theme gets the painted one. */
const INK = {
  [PALETTE.r]: "currentColor",
  [PALETTE.o]: "currentColor",
  [PALETTE.y]: "var(--background)",
  [PALETTE.k]: "currentColor",
  [PALETTE.w]: "var(--background)",
  [PALETTE.s]: "var(--border)",
};

const badge =
  "flex h-[38px] items-center gap-2 rounded-[5px] bg-[#1a1a18] px-2.5 text-white outline outline-1 -outline-offset-1 outline-white/15 transition-colors duration-[var(--k-dur-1)] hover:bg-[#33332f]";

export function LandingFooter() {
  return (
    <footer>
      <nav aria-label="Footer" className="grid border-b border-border md:grid-cols-3">
        {COLUMNS.map(({ title, links }) => (
          <div key={title} className="border-border px-4 pb-8 pt-8 max-md:border-b max-md:last:border-b-0 md:border-r md:px-6 md:pb-10 md:pt-[41px] md:last:border-r-0">
            <h2 className="text-[16px] font-normal leading-6 text-muted-foreground">{title}</h2>
            <ul className="mt-[19px]">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-block py-0.5 text-[15px] font-medium leading-6 underline-offset-4 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative flex flex-col gap-10 px-4 pt-10 md:h-[318px] md:gap-0 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <p className="font-display text-[22px] font-medium leading-none tracking-[-0.03em]">
            <span lang="ja">{site.wordmark}</span>{" "}
            <span className="text-muted-foreground">to continue</span>
          </p>
          <div className="md:text-right">
            <p className="text-[14px] font-medium leading-none">Get Keizoku UI</p>
            <div className="mt-2.5 flex gap-2">
              <Link href="/docs/cli" className={badge}>
                <PixelIcon name="terminal" />
                <BadgeText small="Add it with the" large="shadcn CLI" />
              </Link>
              <a href={site.repository} className={badge}>
                <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-[22px]">
                  <path d={BRAND_MARKS.github.path} />
                </svg>
                <BadgeText small="Read it on" large="GitHub" />
              </a>
            </div>
          </div>
        </div>

        <div aria-hidden className="mx-auto w-44 max-md:order-last md:absolute md:bottom-0 md:left-1/2 md:-translate-x-1/2">
          <Pixel name="daruma" recolor={INK} className="w-full text-[#1a1a18] dark:hidden" />
          <Pixel name="daruma" className="hidden w-full dark:block" />
        </div>

        <div className="flex items-center justify-between gap-4 md:mt-auto md:pb-10">
          <p className="text-[14px] text-muted-foreground">Keizoku UI © 2026. MIT.</p>
          <ThemeSwitch />
        </div>
      </div>

      <div aria-hidden className="relative overflow-hidden">
        {STRIPES.map((color) => (
          <div key={color} className="h-12 md:h-16" style={{ background: color }} />
        ))}
        <Pixel name="koi" className="landing-swim absolute left-[19%] top-[58%] w-16" />
      </div>
    </footer>
  );
}

function BadgeText({ small, large }: { small: string; large: string }) {
  return (
    <span className="text-left leading-none">
      <span className="block text-[9px]">{small}</span>
      <span className="mt-0.5 block text-[15px] font-medium tracking-[-0.02em]">{large}</span>
    </span>
  );
}
