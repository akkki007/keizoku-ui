"use client";

import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { FileAttachments, type Attachment } from "@/components/block/file-attachments";
import { PlaceCard } from "@/components/block/place-card";
import { PricingSection } from "@/components/block/pricing-section";
import { SignUp } from "@/components/block/sign-up";

const inter = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
});

const ATTACHMENTS: Attachment[] = [
  { id: "cv", name: "CV-attachment032.pdf", kind: "file", detail: "32.4MB" },
  { id: "site", name: "CV-untitled-attachment.com", kind: "link", detail: "Wen" },
  { id: "media", name: "untitledmedia-attachment.jpeg", kind: "media", detail: "324KB" },
  { id: "voice", name: "Voice note", kind: "audio", duration: 83, position: 12 },
  {
    id: "poppies",
    name: "Poppies.jpg",
    kind: "image",
    detail: "324 KB",
    src: "/blocks/poppies.webp",
  },
  {
    id: "gerbera",
    name: "Gerbera.jpg",
    kind: "image",
    detail: "324 KB",
    src: "/blocks/gerbera.webp",
  },
  {
    id: "lavender",
    name: "Lavender.jpg",
    kind: "image",
    detail: "324 KB",
    src: "/blocks/lavender.webp",
  },
];

export function FileAttachmentsDemo({ className }: { className?: string }) {
  return (
    <div className={`${inter.variable} flex w-full justify-center`}>
      <FileAttachments
        defaultAttachments={ATTACHMENTS}
        className={className ?? "max-w-[35.6em] text-[16px] max-sm:text-[11.5px]"}
      />
    </div>
  );
}

export function PlaceCardDemo({ className }: { className?: string }) {
  return (
    <div className={`${inter.variable} flex w-full justify-center`}>
      <PlaceCard
        className={className ?? "text-[17px] max-sm:text-[12.5px]"}
        tag="Lush and green"
        month="JAN"
        day={25}
        title="Discovering peace"
        description="Far from the city’s noise, the green mountains stretch endlessly into the horizon, blanketed with mist and silence."
        image="/blocks/green-hills.webp"
        imageAlt="Low sun over folded green hills"
        place="Blue Ridge"
        region="Virginia, USA"
      />
    </div>
  );
}

export function PricingSectionDemo() {
  return (
    <div className={inter.variable}>
      <PricingSection />
    </div>
  );
}

/** Stands in for a server, so the waiting state can be seen. */
const pretend = () => new Promise<void>((resolve) => setTimeout(resolve, 1400));

export function SignUpDemo() {
  return (
    <div className={jakarta.variable}>
      <SignUp onEmail={pretend} />
    </div>
  );
}
