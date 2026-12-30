"use client";

import { useId, useState } from "react";
import { site } from "@/lib/site";
import { AGENTS, type Agent } from "./agents";
import { CodeBlock } from "./code-block";
import { Pills } from "./pills";

function Mark({ agent }: { agent: Agent }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-3.5 shrink-0">
      <path d={agent.mark} />
    </svg>
  );
}

const fence = (language: string, code: string) => `\`\`\`${language}\n${code}\n\`\`\``;

function prompt(agent: Agent): string {
  const connect = agent.file
    ? `Add this to \`${agent.file}\`, keeping whatever else is in it:`
    : "Run this:";
  return `Set up Keizoku UI (${site.origin}), a library of React components, in this
project. Take the steps in order, and stop to tell me if one of them fails.

1. Look at the project first. It has to be React 19 with TypeScript, Tailwind CSS v4
   and the \`@/*\` path alias. If something is missing, say what, and change nothing.

2. If there is no \`components.json\`, create one with the defaults:

${fence("bash", "npx shadcn@latest init")}

3. Register the \`@keizoku\` namespace in \`components.json\`. Leave the rest of the
   file as it is:

${fence("json", JSON.stringify({ registries: { "@keizoku": `${site.origin}/r/{name}.json` } }, null, 2))}

4. Connect the Keizoku MCP server, so that you can look up components, their props and
   their source. ${connect}

${fence(agent.language, agent.config)}

   It loads with the next session, so remind me to start one.

5. Install one component to prove it works, and tell me which files it wrote:

${fence("bash", "npx shadcn@latest add @keizoku/run-widget")}

Do not add the Keizoku theme unless I ask: it replaces my colours. The docs are at
${site.origin}/docs.`;
}

/** One prompt that does the whole installation, in each agent's terms. */
export function AgentSetup() {
  const id = useId();
  const [chosen, setChosen] = useState<Agent["id"]>("claude");
  const agent = AGENTS.find((candidate) => candidate.id === chosen) ?? AGENTS[0];

  return (
    <div className="min-w-0">
      <Pills
        id={id}
        label="Your agent"
        options={AGENTS.map((option) => ({
          value: option.id,
          label: option.name,
          icon: <Mark agent={option} />,
        }))}
        value={chosen}
        onValueChange={setChosen}
        className="mb-3"
      />
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${chosen}`}>
        <CodeBlock key={chosen} code={prompt(agent)} language="markdown" />
      </div>
    </div>
  );
}

/** How each agent is told about the MCP server. */
export function AgentConnect() {
  return (
    <div className="space-y-7">
      {AGENTS.map((agent) => (
        <div key={agent.id}>
          <h3 className="mb-3 flex items-center gap-2.5 text-[15px] font-medium text-foreground">
            <Mark agent={agent} />
            {agent.name}
            {agent.file && (
              <span className="font-mono text-[12px] font-normal text-muted-foreground">
                {agent.file}
              </span>
            )}
          </h3>
          <CodeBlock code={agent.config} language={agent.language} />
        </div>
      ))}
    </div>
  );
}
