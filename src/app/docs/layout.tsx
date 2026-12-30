import type { ReactNode } from "react";
import { CommandMenuProvider } from "@/components/docs/command-menu";
import { DocsShell } from "@/components/docs/docs-shell";
import { COMPONENTS, GUIDES, PAGES } from "@/components/docs/navigation";
import { SiteNavbar } from "@/components/site/site-navbar";
import "./docs.css";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <CommandMenuProvider navigation={PAGES}>
      <SiteNavbar />
      <DocsShell guides={GUIDES} components={COMPONENTS} pages={PAGES}>
        {children}
      </DocsShell>
    </CommandMenuProvider>
  );
}
