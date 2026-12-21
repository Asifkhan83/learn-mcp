import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { registerTools } from "./tools.ts";

// Builds a brand-new MCP server. The handler below calls this once per request,
// so no tool, variable or request state is ever shared between two requests
// (or two users).
function createServer(): McpServer {
	const server = new McpServer({ name: "learn-mcp-step-02", version: "0.1.0" });
	registerTools(server);
	return server;
}

// Created once, when the Worker starts. That is safe because the handler holds no
// request data: it only knows how to answer POST /mcp by calling createServer().
const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });

export default {
	fetch(request, env, ctx): Promise<Response> | Response {
		const url = new URL(request.url);
		if (url.pathname === "/mcp") {
			return mcpHandler(request, env, ctx);
		}
		// Anything else is not MCP: a plain hint helps when someone opens the URL in a browser.
		return new Response("learn-mcp-step-02: the MCP endpoint is POST /mcp\n", { status: 404 });
	},
} satisfies ExportedHandler;
