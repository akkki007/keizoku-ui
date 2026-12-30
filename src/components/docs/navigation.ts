import { CATALOG, SECTIONS } from "@/lib/catalog";
import type { IconName } from "@/components/landing/pixel";
import type { NavEntry } from "./command-menu";
import { isGroup, type NavGroup, type NavNode } from "./navigation-types";

export type { NavGroup, NavLink, NavNode } from "./navigation-types";

export const GUIDES: NavNode[] = [
  { label: "Introduction", href: "/docs/introduction", icon: "book" },
  { label: "Installation", href: "/docs/installation", icon: "download" },
  { label: "All components", href: "/docs/components", icon: "grid" },
  {
    label: "Guides",
    icon: "ruler",
    links: [
      { label: "Theming", href: "/docs/theming" },
      { label: "Manual setup", href: "/docs/manual-setup" },
      { label: "CLI", href: "/docs/cli" },
    ],
  },
  { label: "MCP server", href: "/docs/mcp", icon: "plug" },
];

const SECTION_ICONS: Record<(typeof SECTIONS)[number]["id"], IconName> = {
  widgets: "widget",
  controls: "slider",
  sections: "layout",
  cards: "card",
  links: "link",
};

export const COMPONENTS: NavGroup[] = SECTIONS.map(({ id, title }) => {
  const links = CATALOG.filter((entry) => entry.section === id).map((entry) => ({
    label: entry.title,
    href: `/docs/${entry.name}`,
  }));
  return { label: title, icon: SECTION_ICONS[id], count: links.length, links };
});

/** Every page in the order the sidebar lists them. The palette, the
 *  breadcrumb and the links at the foot of a page all read this. */
export const PAGES: NavEntry[] = [...GUIDES, ...COMPONENTS].flatMap((node) =>
  isGroup(node)
    ? node.links.map((link) => ({ ...link, section: node.label }))
    : [{ label: node.label, href: node.href }],
);
