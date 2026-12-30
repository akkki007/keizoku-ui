import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { isValidElement, type ComponentProps, type ReactNode } from "react";
import { AgentConnect, AgentSetup } from "@/components/docs/agent-setup";
import { CodeBlock } from "@/components/docs/code-block";
import { Command } from "@/components/docs/command";
import { ComponentGallery } from "@/components/docs/component-gallery";
import { Anatomy, Api, Example, Install, Keyboard, Notes, Preview } from "@/components/docs/entry";
import { Code } from "@/components/docs/table";
import { TokensSource } from "@/components/docs/tokens-source";
import { cn } from "@/lib/utils";

function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  const className =
    "font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-[var(--k-dur-1)] hover:decoration-foreground";
  return href.startsWith("/") || href.startsWith("#") ? (
    <Link href={href} className={className} {...props} />
  ) : (
    <a href={href} target="_blank" rel="noreferrer" className={className} {...props} />
  );
}

function Heading({
  as: Tag,
  id,
  children,
  className,
}: {
  as: "h2" | "h3";
  id?: string;
  children?: ReactNode;
  className: string;
}) {
  return (
    <Tag id={id} className={cn("group/heading text-foreground", className)}>
      {children}
      {id && (
        <a
          href={`#${id}`}
          aria-label="Link to this section"
          className="ml-2 text-muted-foreground opacity-0 transition-opacity duration-[var(--k-dur-1)] focus-visible:opacity-100 group-hover/heading:opacity-100"
        >
          #
        </a>
      )}
    </Tag>
  );
}

/** A fence in Markdown is drawn by the same block as every other. */
function Fence({ children }: { children?: ReactNode }) {
  const text = (node: ReactNode): string => {
    if (typeof node === "string") return node;
    if (Array.isArray(node)) return node.map(text).join("");
    return isValidElement<{ children?: ReactNode }>(node) ? text(node.props.children) : "";
  };
  return <CodeBlock code={text(children)} />;
}

const components: MDXComponents = {
  h2: (props) => (
    <Heading as="h2" className="text-[22px] font-medium leading-8 tracking-[-0.025em]" {...props} />
  ),
  h3: (props) => (
    <Heading as="h3" className="text-[16px] font-medium leading-6 tracking-[-0.01em]" {...props} />
  ),
  a: Anchor,
  code: Code,
  pre: Fence,
  table: (props) => (
    <div className="overflow-x-auto rounded-xl bg-muted">
      <table className="w-full border-collapse text-left text-[13px] leading-5" {...props} />
    </div>
  ),
  tr: (props) => <tr className="[tbody_&]:border-t [tbody_&]:border-border" {...props} />,
  th: (props) => (
    <th
      scope="col"
      className="h-10 whitespace-nowrap px-4 font-medium text-muted-foreground"
      {...props}
    />
  ),
  td: (props) => <td className="px-4 py-2.5 align-top" {...props} />,
  strong: (props) => <strong className="font-medium text-foreground" {...props} />,

  AgentConnect,
  AgentSetup,
  Anatomy,
  Api,
  CodeBlock,
  Command,
  ComponentGallery,
  Example,
  Install,
  Keyboard,
  Notes,
  Preview,
  TokensSource,
};

export function useMDXComponents(overrides: MDXComponents = {}) {
  return { ...components, ...overrides };
}
