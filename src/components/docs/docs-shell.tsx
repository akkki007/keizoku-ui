"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PixelIcon } from "@/components/landing/pixel";
import { cn } from "@/lib/utils";
import { SearchTrigger, type NavEntry } from "./command-menu";
import { isGroup, type NavGroup, type NavNode } from "./navigation-types";

/* The docs as a workbench: the page sits in a panel, and the shelf of
 * everything else stands beside it. The site's own bar stays above both.
 *
 * The document scrolls, not the panel, so the browser's own scroll position,
 * anchors and find-in-page all keep working. */

export interface DocsShellProps {
  guides: NavNode[];
  components: NavGroup[];
  pages: NavEntry[];
  children: ReactNode;
}

const iconButton =
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-[var(--k-dur-1)] hover:bg-accent hover:text-foreground";

export function DocsShell({ guides, components, pages, children }: DocsShellProps) {
  const pathname = usePathname();
  const [shelf, setShelf] = useState(true);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const page = pages.find((entry) => entry.href === pathname);

  // A link in the drawer was followed, so the drawer has done its job.
  useEffect(() => {
    drawerRef.current?.close();
  }, [pathname]);

  const list = <Shelf guides={guides} components={components} pathname={pathname} />;

  return (
    <div className="keizoku-docs flex bg-muted">
      <aside
        aria-label="Documentation"
        className={cn(
          "sticky top-[49px] hidden h-[calc(100dvh-49px)] shrink-0 overflow-hidden transition-[width] duration-[var(--k-dur-3)] ease-[var(--k-ease-travel)] md:block",
          shelf ? "w-60" : "w-2",
        )}
      >
        <div
          inert={!shelf}
          className="h-full w-60 overflow-y-auto px-3 pb-16 pt-4 [mask-image:linear-gradient(to_bottom,#000_calc(100%-64px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {list}
        </div>
      </aside>

      <dialog
        ref={drawerRef}
        aria-label="Documentation"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="docs-drawer m-0 h-dvh max-h-none w-[min(300px,84vw)] border-r border-border bg-background text-foreground backdrop:bg-black/50 md:hidden"
      >
        <div className="flex h-12 items-center justify-between border-b border-border pl-5 pr-2">
          <span className="text-[14px] font-medium">Documentation</span>
          <button
            type="button"
            aria-label="Close"
            onClick={() => drawerRef.current?.close()}
            className={iconButton}
          >
            <PixelIcon name="close" className="h-2.5" />
          </button>
        </div>
        <div className="h-[calc(100dvh-48px)] overflow-y-auto px-3 pb-10 pt-3">{list}</div>
      </dialog>

      <div className="min-w-0 flex-1 md:py-2 md:pr-2">
        {/* The panel's top edge travels with the page, so it has to hide what
            passes behind its corners and the gap above it. */}
        <div className="sticky top-[49px] z-20 before:absolute before:inset-x-0 before:-top-2 before:-z-10 before:h-6 before:bg-muted max-md:before:hidden md:top-[57px]">
          <div className="flex h-12 items-center gap-2 border-b border-border bg-background px-2 md:rounded-t-xl md:border">
            <button
              type="button"
              aria-label="Open the page list"
              onClick={() => drawerRef.current?.showModal()}
              className={cn(iconButton, "md:hidden")}
            >
              <PixelIcon name="sidebar" className="h-3" />
            </button>
            <button
              type="button"
              aria-label={shelf ? "Hide the page list" : "Show the page list"}
              aria-expanded={shelf}
              onClick={() => setShelf(!shelf)}
              className={cn(iconButton, "hidden md:grid")}
            >
              <PixelIcon name="sidebar" className="h-3" />
            </button>
            <span aria-hidden className="h-5 w-px bg-border" />
            <nav aria-label="Breadcrumb" className="min-w-0 pl-2 text-[13px]">
              <ol className="flex items-center gap-1.5 whitespace-nowrap text-muted-foreground">
                <li className="max-sm:hidden">
                  <Link
                    href="/docs/introduction"
                    className="transition-colors duration-[var(--k-dur-1)] hover:text-foreground"
                  >
                    Docs
                  </Link>
                </li>
                {page?.section && (
                  <li className="flex items-center gap-1.5">
                    <span aria-hidden className="max-sm:hidden">
                      /
                    </span>
                    {page.section}
                  </li>
                )}
                {page && (
                  <li className="flex min-w-0 items-center gap-1.5">
                    <span aria-hidden className={page.section ? undefined : "max-sm:hidden"}>
                      /
                    </span>
                    <span aria-current="page" className="truncate font-medium text-foreground">
                      {page.label}
                    </span>
                  </li>
                )}
              </ol>
            </nav>
            <div className="ml-auto flex items-center gap-1.5">
              <SearchTrigger className="hidden h-8 w-56 rounded-md border-transparent sm:flex" />
              <ThemeButton />
            </div>
          </div>
        </div>
        <div className="min-h-[calc(100dvh-113px)] bg-background md:rounded-b-xl md:border md:border-t-0 md:border-border">
          {children}
        </div>
      </div>
    </div>
  );
}

function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label="Switch between light and dark"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={iconButton}
    >
      <PixelIcon name="sun" className="h-3.5 dark:hidden" />
      <PixelIcon name="moon" className="hidden h-3.5 dark:block" />
    </button>
  );
}

/* ── The shelf ─────────────────────────────────────────────────────────── */

const row =
  "flex h-9 w-full items-center gap-3 rounded-md px-2.5 text-left text-[14px] transition-colors duration-[var(--k-dur-1)]";

function Shelf({
  guides,
  components,
  pathname,
}: Pick<DocsShellProps, "guides" | "components"> & { pathname: string }) {
  return (
    <nav aria-label="Pages">
      <ul>
        {guides.map((node) => (
          <li key={node.label}>
            {isGroup(node) ? (
              <Group group={node} pathname={pathname} />
            ) : (
              <Link
                href={node.href}
                aria-current={pathname === node.href ? "page" : undefined}
                className={cn(
                  row,
                  pathname === node.href
                    ? "bg-foreground/[0.06] font-medium text-foreground"
                    : "text-foreground/80 hover:bg-foreground/[0.04] hover:text-foreground",
                )}
              >
                <Glyph name={node.icon} />
                {node.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
      <p className="px-2.5 pb-1.5 pt-6 text-[12px] font-medium text-muted-foreground">Components</p>
      <ul>
        {components.map((group) => (
          <li key={group.label}>
            <Group group={group} pathname={pathname} startsOpen />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Glyph({ name }: { name: NavGroup["icon"] }) {
  return (
    <span aria-hidden className="grid w-4 shrink-0 place-items-center text-muted-foreground">
      <PixelIcon name={name} className="h-[11px]" />
    </span>
  );
}

function Group({
  group,
  pathname,
  startsOpen = false,
}: {
  group: NavGroup;
  pathname: string;
  startsOpen?: boolean;
}) {
  const here = group.links.some((link) => link.href === pathname);
  const [chosen, setChosen] = useState<boolean | null>(null);
  // Until someone says otherwise, a group is open if you are in it.
  const open = chosen ?? (startsOpen || here);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setChosen(!open)}
        className={cn(
          row,
          "cursor-pointer text-foreground/80 hover:bg-foreground/[0.04] hover:text-foreground",
        )}
      >
        <Glyph name={group.icon} />
        {group.label}
        <span className="ml-auto flex items-center gap-2.5 text-muted-foreground">
          {group.count !== undefined && (
            <span className="font-mono text-[11px] tabular-nums">{group.count}</span>
          )}
          <PixelIcon
            name="chevron"
            className={cn(
              "h-2 transition-transform duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)]",
              open && "rotate-90",
            )}
          />
        </span>
      </button>
      <div
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)]",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <ul className="ml-[17px] min-h-0 overflow-hidden border-l border-border">
          {group.links.map((link) => {
            const active = link.href === pathname;
            return (
              <li key={link.href} className="relative">
                {/* The rule beside the list is inked in where you are. */}
                {active && (
                  <span aria-hidden className="absolute inset-y-1.5 left-0 w-0.5 bg-brand" />
                )}
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "ml-2 flex h-8 items-center rounded-md px-2.5 text-[14px] transition-colors duration-[var(--k-dur-1)]",
                    active
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
