import { describe, expect, it } from "vite-plus/test";
import { mcp } from "./mcp.ts";

// Proof that the server keeps no state between requests: 20 greet calls run at
// the same time in one isolate, and each reply must carry its own name. If anything
// request-specific lived at module level, replies could swap or mix names.
describe("stateless under concurrency", () => {
	it("answers 20 concurrent greet calls, each with its own name", async () => {
		const names = Array.from({ length: 20 }, (_, i) => `User${i + 1}`);

		const replies = await Promise.all(
			names.map((name, i) => mcp("tools/call", { name: "greet", arguments: { name } }, i + 1)),
		);

		replies.forEach((reply, i) => {
			// The JSON-RPC id ties the reply to its request...
			expect(reply.id).toBe(i + 1);
			// ...and the greeting must name that request's user, and no one else.
			const greeting: string = reply.result.structuredContent.greeting;
			expect(greeting).toBe(`Hello, ${names[i]}! Welcome to Stockroom's MCP server.`);
		});
	});
});
