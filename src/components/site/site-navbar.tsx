"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useRef, useState } from "react";
import { useCommandMenu } from "@/components/docs/command-menu";
import { hostGrotesk } from "@/lib/fonts";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Pixel, PixelIcon } from "@/components/landing/pixel";

const LINKS = [
  { label: "Components", href: "/docs/components" },
  { label: "Theming", href: "/docs/theming" },
  { label: "Install", href: "/docs/installation" },
  { label: "CLI", href: "/docs/cli" },
  { label: "Docs", href: "/docs/introduction" },
];

const cell =
  "flex h-full items-center px-4 text-[15px] font-medium transition-colors duration-[var(--k-dur-1)] hover:bg-foreground/[0.045]";

/** The one bar on every page of the site. Every link is a cell, and the cells
 *  share their edges. It carries its own display face, so it does not depend on
 *  what the page around it has loaded. */
export function SiteNavbar() {
  const [open, setOpen] = useState(false);
  const { setOpen: openSearch } = useCommandMenu();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        toggleRef.current?.focus();
      }}
      className={cn(
        hostGrotesk.variable,
        "sticky top-0 z-50 border-b border-border bg-background text-foreground",
      )}
    >
      <div className="flex h-12 items-stretch">
        <Link href="/" className={cn(cell, "gap-2 border-r border-border font-display text-[21px] tracking-[-0.04em]")}>
          <Pixel name="daruma" className="size-6" />
          Keizoku
        </Link>

        <nav aria-label="Primary" className="hidden items-stretch lg:flex">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={cn(cell, "border-r border-border")}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-stretch">
          <button
            type="button"
            onClick={() => openSearch(true)}
            aria-label="Search documentation"
            aria-keyshortcuts="Control+K Meta+K"
            className={cn(cell, "border-l border-border")}
          >
            <PixelIcon name="search" className="h-4" />
          </button>
          {/* Which icon shows is left to CSS: the server cannot know the theme. */}
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label="Switch between light and dark"
            className={cn(cell, "cursor-pointer border-l border-border")}
          >
            <PixelIcon name="sun" className="h-4 dark:hidden" />
            <PixelIcon name="moon" className="hidden h-4 dark:block" />
          </button>
          <a href={site.repository} className={cn(cell, "hidden border-l border-border sm:flex")}>
            GitHub
          </a>
          <Link
            href="/docs/installation"
            className="hidden items-center gap-3 bg-primary px-4 text-[15px] font-medium text-primary-foreground transition-opacity duration-[var(--k-dur-1)] hover:opacity-85 sm:flex"
          >
            Start building
            <PixelIcon name="chevron" />
          </Link>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((isOpen) => !isOpen)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
            className={cn(cell, "border-l border-border lg:hidden")}
          >
            <PixelIcon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      <nav
        id="site-menu"
        aria-label="Mobile"
        hidden={!open}
        className="absolute inset-x-0 top-full border-y border-border bg-background lg:hidden"
      >
        {[...LINKS, { label: "GitHub", href: site.repository }].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className="block border-b border-border px-4 py-3.5 text-[17px] font-medium last:border-b-0 hover:bg-foreground/[0.045]"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
