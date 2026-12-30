import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The one table of the docs. The last column takes the room that is left. */
export function Table({
  head,
  rows,
  wide,
}: {
  head: string[];
  rows: { key: string; cells: ReactNode[] }[];
  /** Has enough columns to need sideways scrolling on a phone. */
  wide?: boolean;
}) {
  return (
    <div className="w-full overflow-x-auto rounded-xl bg-muted">
      <table
        className={cn(
          "w-full border-collapse text-left text-[13px] leading-5",
          wide && "min-w-[640px]",
        )}
      >
        <thead>
          <tr>
            {head.map((label) => (
              <th
                key={label}
                scope="col"
                className="h-10 whitespace-nowrap px-4 text-left align-middle font-medium text-muted-foreground"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, cells }) => (
            <tr key={key} className="border-t border-border">
              {cells.map((cell, index) => (
                <td key={head[index]} className="px-4 py-2.5 align-top last:min-w-[220px]">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Backticks, bold and links, in a sentence from the catalog. */
export function Inline({ text }: { text: string }) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, index) => {
    if (part.startsWith("`")) return <Code key={index}>{part.slice(1, -1)}</Code>;
    if (part.startsWith("**")) {
      return (
        <strong key={index} className="font-medium text-foreground">
          <Inline text={part.slice(2, -2)} />
        </strong>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return (
        <a key={index} href={link[2]} className="text-foreground underline underline-offset-4">
          {link[1]}
        </a>
      );
    }
    return part;
  });
}

export function Code({ children }: { children?: ReactNode }) {
  return (
    <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.86em] text-foreground [td_&]:bg-transparent [td_&]:p-0">
      {children}
    </code>
  );
}
