import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { generateStaticParamsFor, importPage } from "nextra/pages";
import Link from "next/link";
import { ContentsRuler } from "@/components/docs/contents-ruler";
import { PAGES } from "@/components/docs/navigation";
import { site } from "@/lib/site";

type PageProps = { params: Promise<{ mdxPath?: string[] }> };

export const generateStaticParams = generateStaticParamsFor("mdxPath");

/* Every docs page is known at build time, so anything else is a 404 rather
   than an on-demand render that would throw inside importPage. */
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { mdxPath } = await params;
  // /docs has no page of its own to import — the route redirects instead.
  if (!mdxPath?.length) return { title: "Docs", robots: { index: false, follow: true } };

  const { metadata } = await importPage(mdxPath);
  const pathname = "/docs/" + mdxPath.join("/");
  /* The root layout's template appends the site name, so pages carry only
     their own. The OG and Twitter titles need it spelled out, since neither
     goes through the template. */
  const name = typeof metadata.title === "string" ? metadata.title : "Docs";
  const description =
    (typeof metadata.description === "string" && metadata.description) ||
    `${name} — ${site.name} documentation.`;

  /* Setting `openGraph` here replaces the object the root layout supplied,
     including the image Next injects from opengraph-image.tsx — so the card
     has to be named explicitly. */
  const card = `/og?title=${encodeURIComponent(name)}&description=${encodeURIComponent(description)}`;
  const images = [{ url: card, width: 1200, height: 630, alt: `${name} — ${site.name}` }];

  return {
    ...metadata,
    title: name,
    description,
    alternates: { canonical: pathname },
    openGraph: {
      type: "article",
      url: pathname,
      siteName: site.name,
      title: `${name} — ${site.name}`,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} — ${site.name}`,
      description,
      images,
    },
  };
}

export default async function DocsPage({ params }: PageProps) {
  const resolved = await params;
  // /docs itself has no page of its own; the introduction is the first entry.
  if (!resolved.mdxPath?.length) redirect("/docs/introduction");
  const { default: MDXContent, toc, metadata } = await importPage(resolved.mdxPath);

  const href = "/docs/" + resolved.mdxPath.join("/");
  const position = PAGES.findIndex((page) => page.href === href);
  const headings = (toc as { value: unknown; id: string; depth: number }[])
    .filter((heading) => heading.depth === 2 && typeof heading.value === "string")
    .map(({ id, value }) => ({ id, label: String(value) }));

  return (
    <div className="mx-auto flex max-w-[1240px] gap-12 px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-12">
      <article
        id="main-content"
        tabIndex={-1}
        data-pagefind-body
        className="min-w-0 max-w-[920px] flex-1 outline-none"
      >
        <header className="max-w-[660px]">
          <h1 className="text-[32px] font-medium leading-10 tracking-[-0.035em] text-foreground">
            {metadata.title}
          </h1>
          <p className="mt-3 text-pretty text-[15px] leading-[23px] text-muted-foreground">
            {metadata.description}
          </p>
        </header>
        <div className={PROSE}>
          <MDXContent params={resolved} />
        </div>
        <Neighbours previous={PAGES[position - 1]} next={PAGES[position + 1]} />
      </article>
      {headings.length > 1 && (
        <aside className="sticky top-[137px] hidden h-max w-[200px] shrink-0 self-start xl:block">
          <ContentsRuler headings={headings} />
        </aside>
      )}
    </div>
  );
}

/* Prose is held to a measure; blocks have the whole column. Space belongs to
   what comes above: a heading stands well clear of the last section and close
   to its own. */
const PROSE = [
  "mt-9 text-[15px] leading-[23px] text-muted-foreground",
  "[&>*+*]:mt-4 [&>h2]:mt-14 [&>h2:first-child]:mt-0 [&>h3]:mt-9",
  "[&>:is(p,ul,ol,h2,h3)]:max-w-[660px] [&>p]:text-pretty",
  "[&>ul]:list-disc [&>ul]:space-y-2 [&>ul]:pl-5 [&>ul]:marker:text-foreground/30",
  "[&>ol]:list-decimal [&>ol]:space-y-2 [&>ol]:pl-5",
].join(" ");

function Neighbours({
  previous,
  next,
}: {
  previous?: { label: string; href: string };
  next?: { label: string; href: string };
}) {
  const card =
    "flex-1 rounded-xl border border-border px-4 py-3 transition-colors duration-[var(--k-dur-1)] hover:bg-muted";
  return (
    <nav aria-label="Next and previous pages" className="mt-16 flex gap-3" data-pagefind-ignore>
      {previous && (
        <Link href={previous.href} className={card}>
          <span className="block text-[12px] text-muted-foreground">Previous</span>
          <span className="mt-0.5 block text-[14px] font-medium text-foreground">
            {previous.label}
          </span>
        </Link>
      )}
      {next && (
        <Link href={next.href} className={`${card} text-right`}>
          <span className="block text-[12px] text-muted-foreground">Next</span>
          <span className="mt-0.5 block text-[14px] font-medium text-foreground">{next.label}</span>
        </Link>
      )}
    </nav>
  );
}
