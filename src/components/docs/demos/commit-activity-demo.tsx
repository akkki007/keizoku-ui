"use client";

import { IBM_Plex_Sans, Inter } from "next/font/google";
import { CommitActivity, type CommitDay } from "@/components/block/commit-activity";

const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-ibm-plex-sans" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const START = Date.UTC(2026, 4, 24);
const COUNTS =
  "0 2 3 1 4 8 0 2 2 4 1 4 3 0 1 2 3 3 2 1 0 3 6 1 3 0 3 0 0 6 19 18 0 0 3 0 12 10 3 13 2 6 0 2 8 0 3 1 9 7 10 9 9 7 9 12 14 8 14 7 13 14 0 0 6 7 7 17 15 5 5 0 0 8 4 9 0 9 0 11 7 2 0 2 1 0 0 4 2 8 0 0 7 6 12 8 3 9 6 12 5 5 6 7 0 3 5 8 2 4 4 1 0 0 5 7 5 12 0 3 1 7 4 7 2 0 0 19 9 5 7 19 6 0 8 8 0 6 7 0 8 14 6 12 14 0 0 0 5 12 1 8 2 0 0 3 3 3 9 5 8 0 11 8 11 0 2 5 5 5 11 9 11 9 5 4 2 0";

const DAYS: CommitDay[] = COUNTS.split(" ").map((count, index) => ({
  date: new Date(START + index * 86_400_000).toISOString().slice(0, 10),
  count: Number(count),
}));

export function CommitActivityDemo() {
  return (
    <div className={`${plex.variable} ${inter.variable}`}>
      <CommitActivity days={DAYS} className="min-h-dvh" />
    </div>
  );
}
