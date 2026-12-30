import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEMOS } from "@/components/docs/demos";
import { getEntry } from "@/lib/catalog";
import { cn } from "@/lib/utils";

/* A component on a page of its own, at the size of the window. The docs show
   sections through this in a frame, so a section answers to a real viewport
   there rather than to the width of the reading column. */

/** shadcn's neutral tokens, which is what a fresh project would give a
 *  section. The rest are shown in this site's own. */
const NEUTRAL = {
  colorScheme: "light",
  "--background": "#fff",
  "--foreground": "#0a0a0a",
  "--primary": "#171717",
  "--primary-foreground": "#fafafa",
  "--muted-foreground": "#737373",
  "--accent": "#f5f5f5",
  "--input": "#e5e5e5",
  "--ring": "#a1a1a1",
  "--destructive": "#dc2626",
} as React.CSSProperties;

type Props = { params: Promise<{ name: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(DEMOS).map((name) => ({ name }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  // A second demo is named after its component, with a suffix.
  const entry = getEntry(name.replace(/-(glass|player)$/, ""));
  return { title: entry.title, robots: { index: false } };
}

export default async function PreviewPage({ params }: Props) {
  const { name } = await params;
  const entry = DEMOS[name];
  if (!entry) notFound();
  const { Demo, ground, page } = entry;

  if (page) {
    return (
      <div style={NEUTRAL} className="text-foreground">
        <Demo />
      </div>
    );
  }
  return (
    <main className={cn("grid min-h-dvh place-items-center p-6", ground)}>
      <Demo />
    </main>
  );
}
