import Link from "next/link";
import { PixelIcon } from "@/components/landing/pixel";
import { CATALOG, SECTIONS } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { DEMOS } from "./demos";
import { FramedPage } from "./framed-page";

/** A section is given at least this much height, which fills its card. */
const CARD_VIEW = 1280;

/** Every component, live, under its section. The caption is the link, not the
 *  card: the components have controls of their own. */
export function ComponentGallery() {
  return SECTIONS.map(({ id, title }) => {
    const entries = CATALOG.filter((entry) => entry.section === id);
    return (
      <section key={id} aria-labelledby={`${id}-title`} className="not-first:mt-14">
        <h2 id={id} className="scroll-mt-[124px] text-[13px] font-normal text-muted-foreground">
          <span id={`${id}-title`}>{title}</span>
        </h2>
        <ul className="mt-3 grid list-none gap-3 p-0 lg:grid-cols-2">
          {entries.map(({ name, title: label, description }) => {
            const { Demo, ground, page, cardZoom } = DEMOS[name];
            return (
              <li
                key={name}
                className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-muted p-1.5"
              >
                <div
                  className={cn(
                    "relative flex h-[380px] items-center justify-center overflow-hidden rounded-[10px]",
                    page ? "items-start" : "px-5",
                    ground,
                  )}
                >
                  {page ? (
                    <FramedPage
                      name={name}
                      title={`${label}, a picture`}
                      width={page.width}
                      height={Math.max(page.height, CARD_VIEW)}
                      still
                    />
                  ) : (
                    <div
                      className={cn("w-full", id === "widgets" && "[&_section]:max-w-[330px]")}
                      style={{ zoom: cardZoom }}
                    >
                      <Demo />
                    </div>
                  )}
                </div>
                <Link
                  href={`/docs/${name}`}
                  className="group flex items-start gap-4 rounded-[10px] px-3 pb-2.5 pt-3.5"
                >
                  <span className="min-w-0">
                    <span className="block text-[14px] font-medium text-foreground">{label}</span>
                    <span className="mt-1 block text-[13px] leading-5 text-muted-foreground">
                      {description}
                    </span>
                  </span>
                  <PixelIcon
                    name="arrow"
                    className="ml-auto mt-1.5 h-2.5 text-muted-foreground transition-[translate,color] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover:translate-x-1 group-hover:text-foreground"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    );
  });
}
