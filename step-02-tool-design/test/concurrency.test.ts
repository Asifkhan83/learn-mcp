import { describe, expect, it } from "vite-plus/test";
import { mcp } from "./mcp.ts";

// Proof that the server keeps no request state in memory: 20 create_note calls run at
// the same time, and each reply must carry its own customer and a unique ID. Then every
// note must be readable back from KV, the store all copies of the Worker share.
describe("stateless under concurrency", () => {
	it("saves 20 concurrent notes, each with its own customer and ID", async () => {
		const customers = Array.from({ length: 20 }, (_, i) => `Customer ${i + 1}`);

		const replies = await Promise.all(
			customers.map((customer, i) =>
				mcp(
					"tools/call",
					{ name: "create_note", arguments: { customer, text: `Note for ${customer}` } },
					i + 1,
				),
			),
		);

		const ids = replies.map((reply, i) => {
			expect(reply.id).toBe(i + 1);
			expect(reply.result.structuredContent.note.customer).toBe(customers[i]);
			return reply.result.structuredContent.note.id as string;
		});
		expect(new Set(ids).size).toBe(20);

		const reads = await Promise.all(
			ids.map((id) => mcp("tools/call", { name: "get_note", arguments: { id } })),
		);
		reads.forEach((read, i) =>
			expect(read.result.structuredContent.note.text).toBe(`Note for ${customers[i]}`),
		);
	});
});
