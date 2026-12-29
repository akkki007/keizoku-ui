import Link from "next/link";
import { cn } from "@/lib/utils";
import { PixelIcon } from "./pixel";

export function ButtonLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-12 items-center justify-between gap-4 rounded-md bg-foreground/[0.045] px-4 text-[15px] font-medium text-foreground transition-colors duration-[var(--k-dur-1)] hover:bg-foreground/10",
        className,
      )}
    >
      {children}
      <PixelIcon
        name="chevron"
        className="transition-transform duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover:translate-x-1"
      />
    </Link>
  );
}
