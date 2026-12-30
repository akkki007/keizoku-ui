"use client";

import { Caveat, Inter, Permanent_Marker } from "next/font/google";
import * as Pocket from "@/components/block/pocket-folders";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const caveat = Caveat({ subsets: ["latin"], weight: "700", variable: "--font-caveat" });
const marker = Permanent_Marker({ subsets: ["latin"], weight: "400", variable: "--font-permanent-marker" });

const FOLDERS = [
  Pocket.ArchiveFolder,
  Pocket.PhotosFolder,
  Pocket.MailFolder,
  Pocket.GamesFolder,
  Pocket.DesignFolder,
  Pocket.FigmaFolder,
  Pocket.VoiceMemosFolder,
  Pocket.FontsFolder,
  Pocket.ScreenshotsFolder,
  Pocket.RecipesFolder,
  Pocket.TravelFolder,
  Pocket.MoneyFolder,
  Pocket.MusicFolder,
  Pocket.DocumentsFolder,
  Pocket.VideosFolder,
  Pocket.KidsFolder,
  Pocket.TennisFolder,
  Pocket.SportsFolder,
  Pocket.PrivateFolder,
  Pocket.ShoppingFolder,
  Pocket.ReceiptsFolder,
  Pocket.CodeFolder,
  Pocket.DownloadsFolder,
  Pocket.NotesFolder,
];

/** All twenty-four. Each shows what it does once, a little after its neighbour. */
export function PocketFoldersDemo() {
  return (
    <div className={`${inter.variable} ${caveat.variable} ${marker.variable} @container w-full max-w-[1240px]`}>
      <div className="grid grid-cols-2 justify-items-center gap-x-[3%] gap-y-7 @min-[440px]:grid-cols-3 @min-[660px]:grid-cols-4 @min-[1000px]:grid-cols-6 @min-[1000px]:gap-y-12">
        {FOLDERS.map((Folder, index) => (
          <Folder key={index} autoPlay={0.3 + (index % 4) * 0.35} />
        ))}
      </div>
    </div>
  );
}
