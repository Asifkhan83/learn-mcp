import { createExecutionContext } from "cloudflare:test";
import { env, exports } from "cloudflare:workers";
import { expect } from "vite-plus/test";
import worker from "../src/index.ts";

// Builds one 2026-07-28 request: no session, the protocol version and client info travel
// with every call. Shared by all test files.
function mcpRequest(method: string, params: Record<string, unknown>, id: number) {
	// Mcp-Name repeats the tool or prompt name, or the resource URI, from the body.
	const target = params.name ?? params.uri;
	return new Request("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": "2026-07-28",
			"mcp-method": method,
			...(typeof target === "string" ? { "mcp-name": target } : {}),
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method,
			params: {
				...params,
				_meta: {
					"io.modelcontextprotocol/protocolVersion": "2026-07-28",
					"io.modelcontextprotocol/clientCapabilities": {},
					"io.modelcontextprotocol/clientInfo": { name: "vitest", version: "1" },
				},
			},
		}),
	});
}

// Calls the Worker's fetch directly, inside the test's own request, and returns the raw
// response. Only the listen-stream tests need it: the test runtime won't let one request
// write to a stream that a test holds open for another.
export async function sendDirect(method: string, params: Record<string, unknown> = {}, id = 1) {
	// A request arriving at a real Worker also carries Cloudflare's connection details (cf).
	// This server never reads them, so a plain test request is enough.
	const request = mcpRequest(method, params, id) as Parameters<typeof worker.fetch>[0];
	return worker.fetch(request, env, createExecutionContext());
}

// For everything except streams: sends the request and returns the JSON-RPC reply, which
// holds either a result or an error.
export async function mcp(method: string, params: Record<string, unknown> = {}, id = 1) {
	const response = await exports.default.fetch(mcpRequest(method, params, id));
	// The server may answer as JSON or as a one-event SSE stream; accept both.
	const text = await response.text();
	const json = text.startsWith("{") ? text : (text.match(/^data: (.*)$/m)?.[1] ?? "");
	const reply = JSON.parse(json);
	if (!reply.error) expect(response.status).toBe(200);
	return reply;
}
