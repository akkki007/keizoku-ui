"use client";

import { useState } from "react";
import { Inter, Instrument_Sans, Outfit, Rethink_Sans } from "next/font/google";
import {
  BehanceMark,
  BookmarksWidget,
  ChatGptMark,
  DribbbleMark,
  FontsMark,
  NotionMark,
} from "@/components/block/bookmarks-widget";
import { MusicWidget } from "@/components/block/music-widget";
import { ParcelWidget } from "@/components/block/parcel-widget";
import { RunWidget } from "@/components/block/run-widget";
import {
  BitcoinMark,
  BnbMark,
  EthereumMark,
  UsdcMark,
  WalletWidget,
} from "@/components/block/wallet-widget";

/* Loaded here rather than in the root layout: these faces belong to the
   widgets, and no other page should pay for them. */
const inter = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-inter" });
const instrumentSans = Instrument_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-instrument-sans" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const rethinkSans = Rethink_Sans({ subsets: ["latin"], variable: "--font-rethink-sans" });

type DemoProps = { animated?: boolean };

export function RunWidgetDemo({ animated }: DemoProps) {
  const [streak, setStreak] = useState(24);
  return (
    <div className={`${outfit.variable} ${rethinkSans.variable} flex w-full justify-center`}>
      <RunWidget streak={streak} onLog={() => setStreak(streak + 1)} animated={animated} />
    </div>
  );
}

export function ParcelWidgetDemo({ animated }: DemoProps) {
  return (
    <div className={`${inter.variable} flex w-full justify-center`}>
      <ParcelWidget stage="transit" status={{ transit: "45 min" }} animated={animated} />
    </div>
  );
}

export function MusicWidgetDemo({ animated }: DemoProps) {
  return (
    <div className={`${inter.variable} flex w-full justify-center`}>
      <MusicWidget
        title="Highest in the room"
        artist="Travis scott"
        cover="/covers/night-ridge.webp"
        duration={146}
        defaultElapsed={75}
        animated={animated}
      />
    </div>
  );
}

const BOOKMARKS = [
  { name: "ChatGPT", href: "https://chatgpt.com", mark: <ChatGptMark /> },
  { name: "Dribbble", href: "https://dribbble.com", mark: <DribbbleMark /> },
  { name: "Notion", href: "https://notion.so", mark: <NotionMark /> },
  { name: "Behance", href: "https://behance.net", mark: <BehanceMark /> },
  { name: "Google Fonts", href: "https://fonts.google.com", mark: <FontsMark /> },
];

export function BookmarksWidgetDemo({ animated }: DemoProps) {
  return (
    <div className={`${inter.variable} flex w-full justify-center`}>
      <BookmarksWidget bookmarks={BOOKMARKS} more={8} animated={animated} />
    </div>
  );
}

const COINS = [
  { name: "Bitcoin", balance: 6240.5, change: 38.9, mark: <BitcoinMark /> },
  { name: "BNB", balance: 1318.75, change: -6.24, mark: <BnbMark /> },
  { name: "USD Coin", balance: 2500, change: 0.12, mark: <UsdcMark /> },
  { name: "Ethereum", balance: 1940.75, change: 12.54, mark: <EthereumMark /> },
];

export function WalletWidgetDemo({ animated }: DemoProps) {
  return (
    <div className={`${instrumentSans.variable} flex w-full justify-center`}>
      <WalletWidget coins={COINS} animated={animated} />
    </div>
  );
}
