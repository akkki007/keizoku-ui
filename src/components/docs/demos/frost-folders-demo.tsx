"use client";

import { Geist_Mono, Manrope } from "next/font/google";
import { FileText, ImageIcon, Inbox, LayoutGrid } from "lucide-react";
import { FrostFolders, type FrostFolder, type InboxFile } from "@/components/block/frost-folders";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

const FOLDERS: FrostFolder[] = [
  {
    id: "photos",
    name: "Photos",
    detail: "248 items",
    icon: <ImageIcon />,
    files: [
      { id: "current", name: "Current", kind: "image", src: "/blocks/folder-current.webp" },
      { id: "ribbon", name: "Ribbon", kind: "image", src: "/blocks/folder-ribbon.webp" },
    ],
  },
  {
    id: "documents",
    name: "Documents",
    detail: "36 files",
    icon: <FileText />,
    files: [
      { id: "contract", name: "Contract", kind: "page", detail: "Signed · 12 pages", label: "PDF" },
      { id: "invoice", name: "Invoice 0418", kind: "page", detail: "Paid · 2 pages", label: "PDF" },
    ],
  },
  {
    id: "moodboard",
    name: "Moodboard",
    detail: "92 references",
    tone: "dark",
    cover: "/blocks/folder-ribbon.webp",
    icon: <LayoutGrid />,
    files: [
      { id: "night", name: "Night", kind: "image", src: "/blocks/folder-lamp.webp" },
      { id: "lamp", name: "Lamp", kind: "image", src: "/blocks/folder-lamp.webp" },
    ],
  },
];

const INBOX: InboxFile[] = [
  { id: "profile", name: "Profile", kind: "image", src: "/blocks/folder-profile.webp", folder: "photos" },
  { id: "brief", name: "Q4 Brief", kind: "page", detail: "Draft · 8 pages", label: "PDF", folder: "documents" },
  { id: "figure", name: "Figure", kind: "image", src: "/blocks/folder-figure.webp", folder: "moodboard" },
];

export function FrostFoldersDemo() {
  return (
    <div className={`${manrope.variable} ${geistMono.variable}`}>
      <FrostFolders
        folders={FOLDERS}
        inbox={INBOX}
        inboxIcon={<Inbox />}
        autoplay
        className="min-h-dvh"
      />
    </div>
  );
}
