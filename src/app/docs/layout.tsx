import type { ReactNode } from "react";
import { Layout } from "nextra-theme-docs";
import { SiteNavbar } from "@/components/site/site-navbar";
import { DocsBar } from "@/components/docs/docs-bar";
import { DocsFooter } from "@/components/docs/docs-footer";
import { CommandMenuProvider } from "@/components/docs/command-menu";
import { collectNavigation, getDocsPageMap } from "@/components/docs/navigation";
import "nextra-theme-docs/style.css";
import "./docs.css";

export default async function DocsLayout({ children }: { children: ReactNode }) {
  const pageMap = await getDocsPageMap();

  return (
    <div className="keizoku-docs">
      <CommandMenuProvider navigation={collectNavigation(pageMap)}>
        {/* The site's own bar stays; Nextra's is dropped so there is one
            navigation system on the page rather than two stacked. */}
        <SiteNavbar />
        <DocsBar />
        <Layout
          navbar={null}
          /* Nextra's own <Search> is switched off entirely. Every instance of
             it registers a window-level Ctrl+K handler and focuses its input
             unconditionally, so leaving one mounted would race the palette. */
          search={null}
          /* Nextra mounts its own next-themes provider inside ours. Matching
             the settings keeps the two from disagreeing on first paint, when
             nothing is stored yet. */
          nextThemes={{ attribute: "class", defaultTheme: "light", disableTransitionOnChange: true }}
          pageMap={pageMap}
          footer={<DocsFooter />}
          editLink={null}
          feedback={{ content: null }}
          darkMode={false}
          copyPageButton={false}
          sidebar={{ defaultMenuCollapseLevel: 3, toggleButton: false }}
          toc={{ backToTop: null }}
        >
          {children}
        </Layout>
      </CommandMenuProvider>
    </div>
  );
}
