import { cn } from "@/lib/utils";
import { MotionArt } from "./art-motion";
import { RegistryArt } from "./art-registry";
import { StickerArt } from "./art-stickers";
import { TokensArt } from "./art-tokens";
import { ButtonLink } from "./button-link";
import { FeatureIndex } from "./feature-index";

const FEATURES = [
  {
    id: "source",
    index: "Source you own",
    title: "We write the components. You keep them.",
    body: "Each one installs as source, not as a dependency. Read it, change it, and delete the parts you do not need.",
    links: [{ label: "Browse components", href: "/docs/components" }],
    art: <StickerArt />,
  },
  {
    id: "tokens",
    index: "Your own tokens",
    title: "We pick the defaults. You change the tokens.",
    body: "Keizoku reads the colour variables your project already has. Its own palette is a separate install.",
    links: [{ label: "Read about theming", href: "/docs/theming" }],
    art: <TokensArt />,
  },
  {
    id: "registry",
    index: "One command",
    title: "We host the registry. You run one command.",
    body: "The shadcn CLI copies a component and what it needs into your project. You can also copy it by hand.",
    links: [
      { label: "Use the CLI", href: "/docs/cli" },
      { label: "Copy by hand", href: "/docs/manual-setup" },
    ],
    art: <RegistryArt />,
  },
  {
    id: "motion",
    index: "Shared motion",
    title: "We set the pace. You set the clock.",
    body: "Four durations and two curves live in your stylesheet. Edit one to retime every hover, slide and reveal that uses it.",
    links: [{ label: "See the motion scale", href: "/docs/theming#motion" }],
    art: <MotionArt />,
  },
];

export function Features() {
  return (
    <section>
      <h2 className="mx-auto max-w-[900px] text-balance px-4 pb-16 pt-24 text-center font-display text-[36px] font-medium leading-[1.08] tracking-[-0.045em] lg:pb-20 lg:pt-[161px] lg:text-[56px] lg:leading-[60px]">
        Keizoku lets you decide <br className="max-lg:hidden" />
        how your interface works.
      </h2>

      <div className="border-t border-border">
        <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:px-10">
          <div className="max-lg:hidden">
            <FeatureIndex items={FEATURES.map(({ id, index }) => ({ id, label: index }))} />
          </div>

          <div className="lg:border-x lg:border-border">
            {FEATURES.map(({ id, title, body, links, art }, position) => (
              <article
                key={id}
                id={id}
                className="scroll-mt-12 gap-10 border-b border-border px-4 py-10 md:grid md:grid-cols-[minmax(0,272fr)_minmax(0,625fr)] md:px-10 md:even:grid-cols-[minmax(0,625fr)_minmax(0,272fr)]"
              >
                <div className={cn("max-md:mb-8", position % 2 === 1 && "md:order-last")}>
                  <h3 className="text-pretty font-display text-[28px] font-medium leading-[1.2] tracking-[-0.03em] lg:text-[32px] lg:leading-10">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-pretty text-[16px] leading-6 text-foreground/80">{body}</p>
                  <div className="mt-8 flex flex-wrap items-start gap-3 lg:mt-10 lg:flex-col">
                    {links.map(({ label, href }) => (
                      <ButtonLink key={href} href={href}>{label}</ButtonLink>
                    ))}
                  </div>
                </div>
                <div className="self-start">{art}</div>
              </article>
            ))}
            <div className="h-10 max-lg:hidden" />
          </div>
        </div>
      </div>
    </section>
  );
}
