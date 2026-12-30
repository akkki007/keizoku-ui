"use client";

import { useState } from "react";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { useCopy } from "./use-copy";

/* Chrome stays achromatic; colour arrives through content, and syntax is
   content. One hue does the work — vermilion marks the keywords that carry
   a line's meaning, and everything else is the neutral ramp. */
const codeTheme: PrismTheme = {
  plain: { color: "var(--foreground)", backgroundColor: "transparent" },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: { color: "var(--meta)", fontStyle: "italic" },
    },
    { types: ["punctuation", "operator"], style: { color: "var(--meta)" } },
    {
      types: ["keyword", "atrule", "boolean", "tag", "selector"],
      style: { color: "var(--brand-text)" },
    },
    {
      types: ["string", "attr-value", "char", "inserted"],
      style: { color: "var(--muted-foreground)" },
    },
    { types: ["function", "class-name"], style: { color: "var(--foreground)" } },
    { types: ["attr-name", "property"], style: { color: "var(--muted-foreground)" } },
  ],
};

/** Taller than this and a block is folded until asked. */
const FOLD_AT = 24;

export interface CodeBlockProps {
  code: string;
  language?: string;
  /** Where it goes: a file path, over the block. */
  title?: string;
  className?: string;
}

export function CodeBlock({ code, language = "bash", title, className }: CodeBlockProps) {
  const { hasCopied, status, copy } = useCopy();
  const text = code.trim();
  const lines = text.split("\n").length;
  const folds = lines > FOLD_AT;
  const [folded, setFolded] = useState(folds);
  // A command or a scrap of config has nothing to point at by number.
  const numbered = lines > 3 && /^(tsx?|jsx?|javascript|typescript|css)$/.test(language);

  return (
    <div className={cn("min-w-0", className)}>
      <span className="sr-only" role="status">
        {status}
      </span>
      {title && (
        <div className="mb-2 truncate font-mono text-[12px] text-muted-foreground">{title}</div>
      )}
      <div className="relative min-w-0 overflow-hidden rounded-xl bg-muted">
        <CopyButton
          copied={hasCopied}
          onClick={() => copy(text)}
          aria-label="Copy code"
          className="absolute right-2 top-2.5 z-10 bg-muted"
        />
        <div
          data-code
          tabIndex={0}
          role="region"
          aria-label={title ?? "Code"}
          className={cn(
            "overflow-auto py-3 pl-4 pr-12 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]",
            folded && "max-h-[340px]! overflow-hidden",
          )}
        >
          <Highlight theme={codeTheme} code={text} language={language}>
            {({ style, tokens, getLineProps, getTokenProps }) => (
              <pre
                className="font-mono text-[13px] leading-5"
                style={{ ...style, backgroundColor: "transparent" }}
              >
                {tokens.map((line, index) => (
                  <div key={index} {...getLineProps({ line })} className="table-row">
                    {numbered && (
                      <span
                        aria-hidden
                        className="table-cell select-none pr-5 text-right tabular-nums text-muted-foreground/50"
                      >
                        {index + 1}
                      </span>
                    )}
                    <span className="table-cell">
                      {line.map((token, key) => (
                        <span key={key} {...getTokenProps({ token })} />
                      ))}
                    </span>
                  </div>
                ))}
              </pre>
            )}
          </Highlight>
        </div>
        {folded && (
          <div className="absolute inset-x-0 bottom-0 flex h-24 items-end justify-center bg-[linear-gradient(to_top,var(--muted)_20%,transparent)] pb-3">
            <button
              type="button"
              onClick={() => setFolded(false)}
              className="h-7 cursor-pointer rounded-md border border-border bg-background px-3 text-[12px] font-medium text-foreground transition-colors duration-[var(--k-dur-1)] hover:bg-accent"
            >
              Expand
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
