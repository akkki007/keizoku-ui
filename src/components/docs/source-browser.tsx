"use client";

import { useEffect, useId, useState } from "react";
import { CodeBlock } from "./code-block";
import { Pills } from "./pills";

interface SourceFile {
  path: string;
  content: string;
}

const isSourceFile = (value: unknown): value is SourceFile =>
  typeof value === "object" &&
  value !== null &&
  "path" in value &&
  typeof value.path === "string" &&
  "content" in value &&
  typeof value.content === "string";

const language = (path: string) =>
  ({ css: "css", json: "json", svg: "markup" })[path.split(".").pop() ?? ""] ?? "tsx";

/** The files the CLI would write, read from the manifest it reads. Fetched when
 *  asked for: a component's source is far larger than the page about it. */
export function SourceBrowser({ name }: { name: string }) {
  const id = useId();
  const [files, setFiles] = useState<SourceFile[] | null>(null);
  const [path, setPath] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    fetch(`/r/${name}.json`, { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then((manifest: { files?: unknown }) => {
        if (!Array.isArray(manifest.files) || !manifest.files.every(isSourceFile)) {
          throw new Error("Unexpected manifest");
        }
        const own = manifest.files.find((file) => file.path.endsWith(`/${name}.tsx`));
        setFiles(manifest.files);
        setPath((own ?? manifest.files[0]).path);
      })
      .catch(() => {
        if (!request.signal.aborted) setFailed(true);
      });
    return () => request.abort();
  }, [name]);

  const file = files?.find((candidate) => candidate.path === path);
  if (!files || !file) {
    return (
      <p
        role="status"
        className="grid min-h-[440px] place-items-center rounded-2xl bg-muted px-6 text-center text-[14px] text-muted-foreground"
      >
        {failed
          ? "The source did not load. The command below installs the same files."
          : "Loading the source…"}
      </p>
    );
  }

  return (
    <div className="min-w-0">
      {files.length > 1 && (
        <Pills
          id={id}
          label="File"
          options={files.map((option) => ({
            value: option.path,
            label: option.path.split("/").pop() ?? option.path,
          }))}
          value={path}
          onValueChange={setPath}
          className="mb-3 font-mono"
        />
      )}
      <div id={`${id}-panel`}>
        <CodeBlock
          key={path}
          code={file.content}
          language={language(path)}
          title={path}
          className="[&_[data-code]]:max-h-[560px]"
        />
      </div>
    </div>
  );
}
