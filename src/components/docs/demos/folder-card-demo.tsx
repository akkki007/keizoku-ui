"use client";

import { useState } from "react";
import { Plus_Jakarta_Sans, Space_Mono } from "next/font/google";
import { FolderAdd, FolderCard, FolderMore } from "@/components/block/folder-card";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-plus-jakarta-sans" });
const spaceMono = Space_Mono({ subsets: ["latin"], weight: "400", variable: "--font-space-mono" });

/** Three folders, scattered as on a desk; in a narrow space, one under another. */
export function FolderCardDemo({ animated }: { animated?: boolean }) {
  const [files, setFiles] = useState(0);
  const [archived, setArchived] = useState(false);
  const place = "mx-auto max-w-[340px] @min-[600px]:absolute @min-[600px]:max-w-none @min-[600px]:w-[42.5%]";
  return (
    <div className={`${jakarta.variable} ${spaceMono.variable} @container w-full max-w-[760px]`}>
      <div className="relative flex flex-col gap-12 @min-[600px]:block @min-[600px]:aspect-[1200/1130]">
        <FolderCard
          title="My Files"
          meta={files ? `${files} added` : undefined}
          image="/blocks/folder-streaks.webp"
          action={<FolderAdd label="Add a file" onClick={() => setFiles(files + 1)} />}
          animated={animated}
          className={`${place} left-[6.8%] top-[4.4%]`}
        />
        <FolderCard
          variant="archive"
          title="Archives"
          image="/blocks/folder-swirl.webp"
          open={archived}
          onOpenChange={setArchived}
          action={<FolderMore label="Keep Archives open" aria-pressed={archived} onClick={() => setArchived(!archived)} />}
          animated={animated}
          className={`${place} left-[53.4%] top-[30.1%]`}
        />
        <FolderCard
          variant="dark"
          title="My Files"
          meta="Wed 19 Aug"
          image="/blocks/folder-marble.webp"
          animated={animated}
          className={`${place} left-[6.8%] top-[58.8%]`}
        />
      </div>
    </div>
  );
}
