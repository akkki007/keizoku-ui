import Link from "next/link";
import { PixelIcon, type IconName } from "./pixel";

const CARDS: { title: string; body: string; href: string; icon: IconName }[] = [
  {
    title: "Install",
    body: "Set up a project, or add Keizoku to one you already have.",
    href: "/docs/installation",
    icon: "bolt",
  },
  {
    title: "Theming",
    body: "What the palette changes, and how to take only part of it.",
    href: "/docs/theming",
    icon: "drop",
  },
  {
    title: "CLI",
    body: "Add components, browse the registry, or connect it over MCP.",
    href: "/docs/cli",
    icon: "terminal",
  },
];

/** Dark in both themes, so it always divides the page from its footer. */
export function Deeper() {
  return (
    <section className="mt-16 bg-[#161523] pb-10 text-white lg:mt-20">
      <div className="border-b border-white/12">
        <h2 className="mx-auto flex h-[108px] max-w-[1440px] items-center px-4 font-display text-[34px] font-medium leading-none tracking-[-0.045em] lg:h-[132px] lg:px-10 lg:text-[44px]">
          Go deeper.
        </h2>
      </div>
      <div className="border-b border-white/12">
        <ul className="mx-auto max-w-[1440px] md:grid md:grid-cols-3 lg:px-10">
          {CARDS.map(({ title, body, href, icon }) => (
            <li key={href} className="border-white/12 max-md:border-b max-md:last:border-b-0 md:border-r lg:first:border-l max-lg:last:border-r-0">
              <Link
                href={href}
                className="group flex h-full min-h-[220px] flex-col px-4 py-8 transition-colors duration-[var(--k-dur-1)] hover:bg-white/5 md:min-h-[340px] md:px-6 lg:px-10 lg:py-10"
              >
                <PixelIcon name={icon} className="h-5 self-start" />
                <h3 className="mt-7 flex items-center gap-3 font-display text-[28px] font-medium leading-none tracking-[-0.035em] lg:text-[32px]">
                  {title}
                  <PixelIcon
                    name="chevron"
                    className="-translate-x-2 opacity-0 transition-[opacity,translate] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                  />
                </h3>
                <p className="mt-auto max-w-[38ch] text-pretty pt-8 text-[16px] leading-6 text-white/85">{body}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
