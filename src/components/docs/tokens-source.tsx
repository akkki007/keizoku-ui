import { readFile } from "node:fs/promises";
import path from "node:path";
import { CodeBlock } from "./code-block";

/** Renders the real token stylesheet, read at build time, so the CSS shown is
 *  the CSS this site runs on. Documenting it by hand would drift the first time
 *  a token moved. */
export async function TokensSource() {
  const source = await readFile(path.join(process.cwd(), "src/styles/keizoku.css"), "utf8");
  return <CodeBlock code={source} language="css" title="src/styles/keizoku.css" />;
}
