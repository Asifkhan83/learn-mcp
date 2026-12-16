import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";
import { mcp } from "./mcp.ts";

describe("step 01 MCP server", () => {
	it("lists greet and get_time", async () => {
		const res = await mcp("tools/list");
		const names = res.result.tools.map((t: { name: string }) => t.name).sort();
		expect(names).toEqual(["get_time", "greet"]);
	});

	it("greets by name", async () => {
		const res = await mcp("tools/call", { name: "greet", arguments: { name: "Ayesha" } });
		expect(res.result.structuredContent.greeting).toContain("Ayesha");
	});

	it("returns a recoverable error for a bad time zone", async () => {
		const res = await mcp("tools/call", { name: "get_time", arguments: { timezone: "Mars/Base" } });
		expect(res.result.isError).toBe(true);
	});

	it("returns 404 with a hint outside /mcp", async () => {
		const response = await exports.default.fetch("https://example.com/");
		expect(response.status).toBe(404);
	});
});
