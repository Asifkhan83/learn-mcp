import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { registerPrompts } from "./prompts.ts";
import { registerResources } from "./resources.ts";
import { registerTools } from "./tools.ts";

// Builds a brand-new MCP server. The handler below calls this once per request,
// so no tool, variable or request state is ever shared between two requests
// (or two users).
function createServer(): McpServer {
	const server = new McpServer({ name: "learn-mcp-step-03", version: "0.1.0" });
	// The same notes, reachable three ways: the model calls tools, the app or user attaches
	// resources, and the user picks prompts.
	registerTools(server, () => mcpHandler.notify.resourcesChanged());
	registerResources(server);
	registerPrompts(server);
	return server;
}

// Created once, when the Worker starts. That is safe because the handler holds no
// request data: it only knows how to answer POST /mcp by calling createServer().
//
// It does hold the open subscriptions/listen streams, which is why it must be created once:
// notify.resourcesChanged() reaches only streams held by this handler, in this copy of the
// Worker. A client connected to another copy hears nothing. That is fine here, because the
// notification only says "fetch the list again" and the notes themselves are safe in KV, so
// a client that misses it sees the change the next time it lists.
const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });

export default {
	fetch(request, env, ctx): Promise<Response> | Response {
		const url = new URL(request.url);
		if (url.pathname === "/mcp") {
			return mcpHandler(request, env, ctx);
		}
		// Anything else is not MCP: a plain hint helps when someone opens the URL in a browser.
		return new Response("learn-mcp-step-03: the MCP endpoint is POST /mcp\n", { status: 404 });
	},
} satisfies ExportedHandler;
