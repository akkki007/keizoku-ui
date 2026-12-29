import type { ComponentType } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  FileAttachmentsDemo,
  PlaceCardDemo,
  PricingSectionDemo,
  SignUpDemo,
} from "@/components/docs/demos/block-demos";

/* A block on a page of its own, at the size of the window. The docs show
   sections through this in a frame, so a section answers to a real viewport
   there rather than to the width of the reading column. */

/** shadcn's neutral tokens, which is what a fresh project would give it. */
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

const centred = (Demo: ComponentType, ground: string) =>
  function Centred() {
    return (
      <main className="grid min-h-dvh place-items-center p-6" style={{ background: ground }}>
        <Demo />
      </main>
    );
  };

const BLOCKS: Record<string, { title: string; Block: ComponentType }> = {
  "file-attachments": { title: "File Attachments", Block: centred(FileAttachmentsDemo, "#f2f2f2") },
  "place-card": { title: "Place Card", Block: centred(PlaceCardDemo, "#fff") },
  "pricing-section": { title: "Pricing Section", Block: PricingSectionDemo },
  "sign-up": { title: "Sign Up", Block: SignUpDemo },
};

type Props = { params: Promise<{ name: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(BLOCKS).map((name) => ({ name }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  return { title: BLOCKS[name]?.title, robots: { index: false } };
}

export default async function PreviewPage({ params }: Props) {
  const { name } = await params;
  const entry = BLOCKS[name];
  if (!entry) notFound();
  return (
    <div style={NEUTRAL} className="text-foreground">
      <entry.Block />
    </div>
  );
}
