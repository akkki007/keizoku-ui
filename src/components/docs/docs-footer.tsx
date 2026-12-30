import { ThemeSwitch } from "@/components/landing/theme-switch";

/** The theme switch lives at the foot of the page, as it does on the landing
 *  page. */
export function DocsFooter() {
  return (
    <footer className="flex items-center justify-between gap-4 border-t border-border px-4 py-6 md:px-12">
      <p className="text-[14px] text-muted-foreground">Keizoku UI © 2026. MIT.</p>
      <ThemeSwitch />
    </footer>
  );
}
