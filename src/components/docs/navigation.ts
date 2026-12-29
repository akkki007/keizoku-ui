import { cache } from "react";
import { getPageMap } from "nextra/page-map";
import type { NavEntry } from "./command-menu";

export const getDocsPageMap = cache(async () => getPageMap("/docs"));

/** Flatten the page map into the list the palette shows before you type,
 *  keeping each page under the heading it sits beneath in the sidebar. */
export function collectNavigation(items: unknown[]): NavEntry[] {
  const entries: NavEntry[] = [];
  let section: string | undefined;

  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const node = item as { type?: unknown; title?: unknown; name?: unknown; route?: unknown };

    if (node.type === "separator") {
      section = typeof node.title === "string" ? node.title : undefined;
      continue;
    }
    if (typeof node.route === "string" && node.route.startsWith("/docs/")) {
      const label =
        typeof node.title === "string"
          ? node.title
          : typeof node.name === "string"
            ? node.name
            : node.route;
      entries.push({ label, href: node.route, section });
    }
  }

  return entries;
}
