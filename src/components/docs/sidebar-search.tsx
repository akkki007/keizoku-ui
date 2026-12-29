"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { SearchTrigger } from "./command-menu";

/* Nextra's Layout forwards a `search` slot to its mobile panel but gives the
 * desktop sidebar no header of its own, so the trigger is portalled into the
 * real <aside> rather than floated over it with coordinate maths that would
 * have to track the centred content column.
 *
 * Render it from the page, beside the wrapper that renders the sidebar, so
 * both hydrate in one commit and the element is React's by the time this
 * reads it. docs.css reserves the strip it sits in, so the list never shifts. */
const subscribe = () => () => {};
const getSidebar = () => document.querySelector<HTMLElement>("aside.nextra-sidebar");

export function SidebarSearch() {
  const sidebar = useSyncExternalStore(subscribe, getSidebar, () => null);
  if (!sidebar) return null;

  return createPortal(
    <div className="keizoku-sidebar-search">
      <SearchTrigger />
    </div>,
    sidebar,
  );
}
