import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import registry from "../../public/r/registry.json";
import { CATALOG, findEntry, SECTIONS, type CatalogEntry } from "./catalog";
import { site } from "./site";

/* The docs, for something that cannot look at them. Four tools, all of which
 * only read. Installing is left to the shadcn CLI, so a component arrives with
 * what it depends on and the person sees the files change.
 *
 * What it says comes from the catalog the docs pages are made of, and source
 * from the registry the CLI installs from. */

type Item = (typeof registry.items)[number];
const findItem = (name: string): Item | undefined =>
  registry.items.find((item) => item.name === name);

const reply = (text: string) => ({ content: [{ type: "text" as const, text }] });
const refuse = (text: string) => ({ ...reply(text), isError: true });

const sectionTitle = (entry: CatalogEntry) =>
  SECTIONS.find((section) => section.id === entry.section)?.title ?? entry.section;
const install = (name: string) => `npx shadcn@latest add ${site.origin}/r/${name}.json`;
const row = (cells: string[]) =>
  `| ${cells.map((cell) => cell.replaceAll("|", "\\|").replaceAll("\n", " ")).join(" | ")} |`;
const table = (head: string[], rows: string[][]) =>
  [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n");

function unknown(name: string) {
  const names = CATALOG.map((entry) => entry.name).join(", ");
  return refuse(`There is no component called "${name}". The names are: ${names}.`);
}

/** How well a component answers a query: a hit in its name counts for most. */
function score(entry: CatalogEntry, words: string[]): number {
  const name = `${entry.name} ${entry.title}`.toLowerCase();
  const about = `${entry.description} ${sectionTitle(entry)}`.toLowerCase();
  const rest = [
    ...entry.anatomy.map(({ part, role }) => `${part} ${role}`),
    ...entry.api.flatMap(({ props }) => props.map(({ prop }) => prop)),
  ]
    .join(" ")
    .toLowerCase();
  return words.reduce(
    (total, word) =>
      total + (name.includes(word) ? 5 : about.includes(word) ? 3 : rest.includes(word) ? 1 : 0),
    0,
  );
}

function describe(entry: CatalogEntry): string {
  const item = findItem(entry.name);
  const parts = [
    `# ${entry.title}`,
    entry.description,
    `Docs: ${site.origin}/docs/${entry.name}\nSee it alone: ${site.origin}/preview/${entry.name}`,
    `## Install\n\n\`\`\`bash\n${install(entry.name)}\n\`\`\``,
  ];
  if (item) {
    parts.push(
      `npm packages: ${item.dependencies.join(", ") || "none"}\nFiles: ${item.files.map((file) => file.target).join(", ")}`,
    );
  }
  parts.push(
    `## Usage\n\n\`\`\`tsx\n${entry.example}\n\`\`\``,
    `## Anatomy\n\n${table(
      ["Part", "Role"],
      entry.anatomy.map(({ part, role }) => [part, role]),
    )}`,
    "## API\n\nProps marked * have to be given.",
    ...entry.api.map((api) =>
      [
        `### ${api.name}`,
        api.description + (api.extends ? ` Also takes every prop of \`<${api.extends}>\`.` : ""),
        table(
          ["Prop", "Type", "Default", "Description"],
          api.props.map((prop) => [
            prop.prop + (prop.required ? "*" : ""),
            `\`${prop.type}\``,
            prop.defaultValue ? `\`${prop.defaultValue}\`` : "–",
            prop.description,
          ]),
        ),
      ].join("\n\n"),
    ),
    `## Keyboard\n\n${table(
      ["Key", "Does"],
      entry.keyboard.map(({ keys, does }) => [keys, does]),
    )}`,
    `## Notes\n\n${entry.notes.map((note) => `- ${note}`).join("\n")}`,
  );
  return parts.join("\n\n");
}

const SETUP = `# Setting up Keizoku UI

Needs React 19 with TypeScript, Tailwind CSS v4 and the \`@/*\` path alias.

1. If there is no \`components.json\`:

\`\`\`bash
npx shadcn@latest init
\`\`\`

2. To install by name, register the namespace in \`components.json\` and keep everything else in the file:

\`\`\`json
{
  "registries": {
    "@keizoku": "${site.origin}/r/{name}.json"
  }
}
\`\`\`

3. Add a component. The CLI writes its files, installs its npm packages, and merges six motion variables into the stylesheet:

\`\`\`bash
npx shadcn@latest add @keizoku/run-widget
\`\`\`

There is no provider and no token file. Components use the project's own shadcn tokens, or carry a finish of their own.

The theme is optional and replaces the project's palette, so ask before adding it:

\`\`\`bash
${install("theme")}
\`\`\`

Docs: ${site.origin}/docs/installation`;

const NAME = z
  .string()
  .describe("Registry name, such as run-widget. list_components has them all.");
const READ_ONLY = { readOnlyHint: true, openWorldHint: false };

export function createServer(): McpServer {
  const server = new McpServer(
    { name: "keizoku-ui", version: "1.0.0" },
    {
      instructions:
        "Keizoku UI is a library of React components installed as source with the shadcn CLI. " +
        "Use list_components to find one, then get_component for its install command, example and props before writing code with it. " +
        "Install with the CLI rather than copying source, unless the CLI cannot run.",
    },
  );

  server.registerTool(
    "list_components",
    {
      title: "List components",
      description:
        "Every Keizoku UI component and what it is for. Give a query to put the best matches first.",
      inputSchema: {
        query: z
          .string()
          .max(200)
          .optional()
          .describe("What is wanted on screen, such as 'pricing' or 'upload files'."),
      },
      annotations: READ_ONLY,
    },
    ({ query }) => {
      const words = (query ?? "").toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
      const ranked = CATALOG.map((entry) => ({ entry, points: score(entry, words) }))
        .filter(({ points }) => points > 0)
        .sort((a, b) => b.points - a.points)
        // Words like "its" are in every description. Keep to the near-best.
        .filter(({ points }, _, [best]) => points * 2 > best.points)
        .map(({ entry }) => entry);
      const entries = ranked.length ? ranked : CATALOG;
      const lines = entries.map(
        (entry) => `- **${entry.name}** (${sectionTitle(entry)}): ${entry.description}`,
      );
      const lead =
        query && !ranked.length
          ? `Nothing matches "${query}". This is everything there is:`
          : `${entries.length} component${entries.length === 1 ? "" : "s"}:`;
      return reply(`${lead}\n\n${lines.join("\n")}`);
    },
  );

  server.registerTool(
    "get_component",
    {
      title: "Get a component",
      description:
        "One component in full: how to install it, an example, its parts, every prop, its keys and what to watch for.",
      inputSchema: { name: NAME },
      annotations: READ_ONLY,
    },
    ({ name }) => {
      const entry = findEntry(name);
      return entry ? reply(describe(entry)) : unknown(name);
    },
  );

  server.registerTool(
    "get_component_source",
    {
      title: "Get a component's source",
      description:
        "The files the CLI would write, for when it cannot run or the code has to be read. Large, so ask for one file if you can.",
      inputSchema: {
        name: NAME,
        file: z
          .string()
          .optional()
          .describe("Only this file, by path or by file name, such as widget.tsx."),
      },
      annotations: READ_ONLY,
    },
    ({ name, file }) => {
      const item = findEntry(name) && findItem(name);
      if (!item) return unknown(name);
      const files = item.files.filter(
        ({ target }) => !file || target === file || target.endsWith(`/${file}`),
      );
      if (!files.length) {
        return refuse(
          `${name} has no file "${file}". It has: ${item.files.map(({ target }) => target).join(", ")}.`,
        );
      }
      const lead = `npm install ${item.dependencies.join(" ")}\n\nTargets use the aliases in components.json: @components, @ui and @lib.`;
      return reply(
        [
          lead,
          ...files.map(({ target, content }) => `## ${target}\n\n\`\`\`tsx\n${content}\n\`\`\``),
        ].join("\n\n"),
      );
    },
  );

  server.registerTool(
    "get_setup",
    {
      title: "Get the setup steps",
      description: "What a project needs before its first Keizoku UI component, step by step.",
      inputSchema: {},
      annotations: READ_ONLY,
    },
    () => reply(SETUP),
  );

  return server;
}
