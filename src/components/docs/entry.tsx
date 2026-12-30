import { readFile } from "node:fs/promises";
import path from "node:path";
import { getEntry } from "@/lib/catalog";
import { site } from "@/lib/site";
import { CodeBlock } from "./code-block";
import { Command } from "./command";
import { ComponentPreview } from "./component-preview";
import { DEMOS } from "./demos";
import { Code, Inline, Table } from "./table";

/* The parts of a component's page. Each is given a name and looks the rest up,
 * so a page is its headings and whatever only it has to say. */

export function Preview({ name, demo = name }: { name: string; demo?: string }) {
  const { title } = getEntry(name);
  const { Demo, ground, page } = DEMOS[demo];
  return (
    <ComponentPreview
      name={name}
      demo={demo}
      title={title}
      ground={ground}
      page={page}
      compact={demo !== name}
    >
      {!page && <Demo />}
    </ComponentPreview>
  );
}

interface Manifest {
  dependencies: string[];
  files: { target: string }[];
}

const listed = (names: string[]) =>
  names.map((name, index) => (
    <span key={name}>
      {index > 0 && (index === names.length - 1 ? " and " : ", ")}
      <Code>{name}</Code>
    </span>
  ));

export async function Install({ name }: { name: string }) {
  const manifest = JSON.parse(
    await readFile(path.join(process.cwd(), "public/r", `${name}.json`), "utf8"),
  ) as Manifest;
  const files = manifest.files.map((file) =>
    file.target
      .replace("@components/", "components/")
      .replace("@ui/", "components/ui/")
      .replace("@lib/", "lib/"),
  );
  return (
    <>
      <Command run={`shadcn@latest add ${site.origin}/r/${name}.json`} />
      <p>
        Pulls in {listed(manifest.dependencies)}, and writes {listed(files)}. Copying by hand? The
        same files are under Code, above.
      </p>
    </>
  );
}

export function Example({ name }: { name: string }) {
  return <CodeBlock language="tsx" code={getEntry(name).example} />;
}

export function Notes({ name }: { name: string }) {
  return (
    <ul>
      {getEntry(name).notes.map((note) => (
        <li key={note}>
          <Inline text={note} />
        </li>
      ))}
    </ul>
  );
}

export function Anatomy({ name }: { name: string }) {
  return (
    <Table
      head={["Part", "Role"]}
      rows={getEntry(name).anatomy.map(({ part, role }) => ({
        key: part,
        cells: [
          <span key="part" className="whitespace-nowrap font-medium text-foreground">
            {part}
          </span>,
          role,
        ],
      }))}
    />
  );
}

export function Keyboard({ name }: { name: string }) {
  return (
    <Table
      head={["Key", "Does"]}
      rows={getEntry(name).keyboard.map(({ keys, does }) => ({
        key: keys,
        cells: [
          <span key="keys" className="flex items-center gap-1.5 whitespace-nowrap">
            {keys.split(" ").map((key) =>
              key === "or" ? (
                <span key={key} className="text-muted-foreground">
                  or
                </span>
              ) : (
                <kbd
                  key={key}
                  className="grid h-6 min-w-6 place-items-center rounded-md border border-border bg-background px-1.5 font-mono text-[11px] text-foreground"
                >
                  {key}
                </kbd>
              ),
            )}
          </span>,
          <Inline key="does" text={does} />,
        ],
      }))}
    />
  );
}

export function Api({ name }: { name: string }) {
  const { api } = getEntry(name);
  const none = <span className="text-muted-foreground">–</span>;
  return (
    <>
      <p>
        Props marked <Required /> have to be given.
      </p>
      {api.map((entry) => (
        <section key={entry.name} className="not-first:mt-10">
          <h3 className="font-mono text-[14px] font-medium text-foreground">{entry.name}</h3>
          <p className="mt-2">{entry.description}</p>
          {entry.extends && (
            <p className="mt-1 text-[13px]">
              Also takes every prop of <Code>{`<${entry.extends}>`}</Code>.
            </p>
          )}
          <div className="mt-4">
            <Table
              wide
              head={["Prop", "Type", "Default", "Description"]}
              rows={entry.props.map((prop) => ({
                key: prop.prop,
                cells: [
                  <code key="prop" className="whitespace-nowrap font-mono text-foreground">
                    {prop.prop}
                    {prop.required && <Required />}
                  </code>,
                  <code key="type" className="font-mono text-muted-foreground">
                    {prop.type}
                  </code>,
                  prop.defaultValue ? (
                    <code key="default" className="font-mono text-muted-foreground">
                      {prop.defaultValue}
                    </code>
                  ) : (
                    none
                  ),
                  <Inline key="description" text={prop.description} />,
                ],
              }))}
            />
          </div>
        </section>
      ))}
    </>
  );
}

function Required() {
  return (
    <span className="text-brand-text">
      <span aria-hidden>*</span>
      <span className="sr-only"> (required)</span>
    </span>
  );
}
