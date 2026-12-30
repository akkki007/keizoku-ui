import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createServer } from "@/lib/mcp";

/* The MCP endpoint, over Streamable HTTP. It keeps no sessions: every request
 * gets a server of its own, so any instance can answer any of them. */

/** Public and read-only, so a client in a browser may call it from anywhere. */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Protocol-Version",
};

export async function POST(request: Request): Promise<Response> {
  const server = createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  const response = await transport.handleRequest(request);
  for (const [name, value] of Object.entries(CORS)) response.headers.set(name, value);
  return response;
}

/** Without sessions there is no stream to open and nothing to end. */
const notAllowed = () =>
  Response.json(
    {
      jsonrpc: "2.0",
      error: { code: -32000, message: "This MCP server answers POST only. See /docs/mcp." },
      id: null,
    },
    { status: 405, headers: { ...CORS, Allow: "POST, OPTIONS" } },
  );

export const GET = notAllowed;
export const DELETE = notAllowed;

export const OPTIONS = () => new Response(null, { status: 204, headers: CORS });
