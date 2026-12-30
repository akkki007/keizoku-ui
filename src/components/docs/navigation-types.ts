/* Apart from the list itself, so the sidebar can know its shape without the
 * browser downloading the whole catalog. */

import type { IconName } from "@/components/landing/pixel";

export interface NavLink {
  label: string;
  href: string;
}

export interface NavGroup {
  label: string;
  icon: IconName;
  /** Shown beside the label. */
  count?: number;
  links: NavLink[];
}

/** A page of its own, or a group of them. */
export type NavNode = (NavLink & { icon: IconName }) | NavGroup;

export const isGroup = (node: NavNode): node is NavGroup => "links" in node;
