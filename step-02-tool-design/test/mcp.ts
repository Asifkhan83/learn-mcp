import { exports } from "cloudflare:workers";
import { expect } from "vite-plus/test";

// Sends one 2026-07-28 request to the Worker: no session, the protocol version and
// client info travel with every call. Shared by all test files.
export async function mcp(method: string, params: Record<string, unknown> = {}, id = 1) {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": "2026-07-28",
			"mcp-method": method,
			...(typeof params.name === "string" ? { "mcp-name": params.name } : {}),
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
	expect(response.status).toBe(200);
	// The server may answer as JSON or as a one-event SSE stream; accept both.
	const text = await response.text();
	const json = text.startsWith("{") ? text : (text.match(/^data: (.*)$/m)?.[1] ?? "");
	return JSON.parse(json);
}
