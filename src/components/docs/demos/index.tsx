import type { ComponentType } from "react";
import { FileAttachmentsDemo, PlaceCardDemo, PricingSectionDemo, SignUpDemo } from "./block-demos";
import { CommitActivityDemo } from "./commit-activity-demo";
import { EffortSliderDemo } from "./effort-slider-demo";
import { FolderCardDemo } from "./folder-card-demo";
import { FrostFoldersDemo } from "./frost-folders-demo";
import { MusicPlayerDemo } from "./music-player-demo";
import { PocketFoldersDemo } from "./pocket-folders-demo";
import { SocialsDemo, SocialsGlassDemo } from "./socials-demo";
import { WeatherWidgetDemo } from "./weather-widget-demo";
import {
  BookmarksWidgetDemo,
  MusicWidgetDemo,
  ParcelWidgetDemo,
  RunWidgetDemo,
  WalletWidgetDemo,
} from "./widgets-demo";

export interface DemoEntry {
  Demo: ComponentType;
  /** What it stands on. Most components keep one finish in both themes, so
   *  they need a ground that suits them rather than the page. */
  ground: string;
  /** A whole section: shown through a frame, at the size of a window. */
  page?: { width: number; height: number };
  /** Drawn smaller on the All components page, to fit its card. */
  cardZoom?: number;
}

const DESK = "bg-[#f0f0f0] dark:bg-[#1e1e1c]";

/** By registry name. A second demo of one component hangs a suffix on it. */
export const DEMOS: Record<string, DemoEntry> = {
  socials: { Demo: SocialsDemo, ground: "bg-background", cardZoom: 0.68 },
  "socials-glass": { Demo: SocialsGlassDemo, ground: "bg-background" },
  "effort-slider": { Demo: EffortSliderDemo, ground: "bg-[#111]" },
  "pocket-folders": { Demo: PocketFoldersDemo, ground: "bg-[#101012]", cardZoom: 0.42 },
  "folder-card": {
    Demo: FolderCardDemo,
    ground:
      "bg-[#f2f2f2] bg-[radial-gradient(circle,#e6e6e6_2.6px,transparent_3.1px)] bg-size-[18.5px_18.5px]",
    cardZoom: 0.5,
  },
  "file-attachments": { Demo: FileAttachmentsDemo, ground: "bg-[#f2f2f2]", cardZoom: 0.49 },
  "place-card": { Demo: PlaceCardDemo, ground: "bg-white dark:bg-[#1e1e1c]", cardZoom: 0.62 },
  "commit-activity": {
    Demo: CommitActivityDemo,
    ground: "bg-[#f0f0ee]",
    page: { width: 1100, height: 760 },
  },
  "frost-folders": {
    Demo: FrostFoldersDemo,
    ground: "bg-[#e6e7eb]",
    page: { width: 1440, height: 900 },
  },
  "pricing-section": {
    Demo: PricingSectionDemo,
    ground: "bg-[#b1c4c9]",
    page: { width: 1440, height: 1808 },
  },
  "sign-up": { Demo: SignUpDemo, ground: "bg-white", page: { width: 1440, height: 900 } },
  "run-widget": { Demo: RunWidgetDemo, ground: DESK },
  "parcel-widget": { Demo: ParcelWidgetDemo, ground: DESK },
  "bookmarks-widget": { Demo: BookmarksWidgetDemo, ground: DESK },
  "wallet-widget": { Demo: WalletWidgetDemo, ground: DESK },
  "music-widget": { Demo: MusicWidgetDemo, ground: DESK },
  "music-widget-player": { Demo: MusicPlayerDemo, ground: DESK },
  "weather-widget": { Demo: WeatherWidgetDemo, ground: DESK, cardZoom: 0.88 },
};
