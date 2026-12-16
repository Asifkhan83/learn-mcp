import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// One Zod schema per input and output: it gives the TypeScript type, the runtime
// check and the JSON Schema the model reads. Descriptions are written for the model.

const greetInput = z.object({
	name: z
		.string()
		.trim()
		.min(1)
		.max(100)
		.describe("The name of the person to greet, for example \"Ayesha\"."),
});
const greetOutput = z.object({ greeting: z.string() });

const getTimeInput = z.object({
	timezone: z
		.string()
		.min(1)
		.max(64)
		.optional()
		.describe(
			"An IANA time zone name such as \"Asia/Karachi\" or \"Europe/London\". Leave it out for UTC.",
		),
});
const getTimeOutput = z.object({
	timezone: z.string(),
	localTime: z.string().describe("Human-readable local date and time."),
	iso: z.string().describe("The same instant as an ISO 8601 UTC timestamp."),
});

export function registerTools(server: McpServer): void {
	server.registerTool(
		"greet",
		{
			title: "Greet someone",
			description:
				"Say hello to a person by name. Use this when the user asks to greet or welcome someone. Do not use it for questions about the time.",
			inputSchema: greetInput,
			outputSchema: greetOutput,
			// Reads nothing and changes nothing, so clients can call it without asking.
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async ({ name }) => {
			const greeting = `Hello, ${name}! Welcome to Stockroom's MCP server.`;
			// Short text for the model to read, plus structured data that matches outputSchema.
			return { content: [{ type: "text", text: greeting }], structuredContent: { greeting } };
		},
	);

	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Get the current date and time, optionally in a given IANA time zone (for example \"Asia/Karachi\" for Lahore or Karachi). Use this for any question about what time or date it is somewhere.",
			inputSchema: getTimeInput,
			outputSchema: getTimeOutput,
			// Not idempotent: the answer changes every second.
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
		},
		async ({ timezone }) => {
			const zone = timezone ?? "UTC";
			const now = new Date();
			let localTime: string;
			try {
				localTime = new Intl.DateTimeFormat("en-GB", {
					timeZone: zone,
					dateStyle: "full",
					timeStyle: "long",
				}).format(now);
			} catch {
				// A recoverable error the model can act on, instead of an opaque exception.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `"${zone}" is not a valid IANA time zone. Try a name like "Asia/Karachi" or "America/New_York".`,
						},
					],
				};
			}
			const result = { timezone: zone, localTime, iso: now.toISOString() };
			return { content: [{ type: "text", text: `It is ${localTime} (${zone}).` }], structuredContent: result };
		},
	);
}
