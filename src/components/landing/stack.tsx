import { BRAND_MARKS } from "./brand-marks";

const TOOLS = ["nextdotjs", "react", "tailwindcss", "shadcnui", "gsap"] as const;

/* The rules step sideways halfway down, like bricks. On the reference grid
   a cell is 18.82% of the width, and the two courses start at 18.2% and 5.2%. */
const CELL = 18.82;

/** What the library is built on. Labelled, so it does not read as customers. */
export function Stack() {
  return (
    <section aria-labelledby="stack-title" className="relative border-b border-border md:h-[270px]">
      <h2
        id="stack-title"
        className="px-4 pt-8 font-mono text-[11px] font-normal uppercase tracking-[0.14em] text-meta md:absolute md:left-[5.2%] md:top-10 md:p-0"
      >
        Built with
      </h2>

      <div aria-hidden className="max-md:hidden">
        {TOOLS.map((tool, index) => (
          <span key={tool} className="absolute top-0 h-[99px] w-px bg-border" style={{ left: `${18.2 + index * CELL}%` }} />
        ))}
        {[...TOOLS, "end"].map((tool, index) => (
          <span key={tool} className="absolute bottom-0 top-[99px] w-px bg-border" style={{ left: `${5.2 + index * CELL}%` }} />
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-y-8 px-4 py-8 sm:grid-cols-3 md:absolute md:left-[5.2%] md:top-[99px] md:flex md:w-[94.1%] md:p-0">
        {TOOLS.map((tool) => (
          <li
            key={tool}
            className="flex items-center gap-2.5 font-display text-[19px] font-medium tracking-[-0.03em] md:h-[72px] md:w-1/5 md:justify-center lg:text-[22px]"
          >
            {/* GSAP's mark is already its name. */}
            <svg
              aria-hidden
              viewBox={tool === "gsap" ? "0 7 24 10" : "0 0 24 24"}
              fill="currentColor"
              className={tool === "gsap" ? "h-7 w-auto shrink-0 lg:h-8" : "size-6 shrink-0 lg:size-7"}
            >
              <path d={BRAND_MARKS[tool].path} />
            </svg>
            <span className={tool === "gsap" ? "sr-only" : undefined}>{BRAND_MARKS[tool].name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
