import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// ⚠️ A DELIBERATELY BAD tool, for instruction 6 of step 02. It is never registered:
// src/index.ts only calls registerTools() from tools.ts. It exists so you can compare it,
// line by line, with the four good notes tools and explain the difference in your own words.
//
// Each numbered comment marks one design mistake. Don't fix them here: name them,
// and say which good tool avoids each one and how.

export function registerBadTools(server: McpServer): void {
	server.registerTool(
		// 1. A vague name: no "note" or "customer", so claude.ai's tool search has nothing
		//    to match when a rep says "save a note about Karachi Foods".
		"process",
		{
			// 2. No title and no description: the model has to guess what this does,
			//    when to use it, and when not to.
			inputSchema: z.object({
				// 3. One tool, four jobs, picked by a free-text "action". A harmless list
				//    and a permanent delete now share one schema and one set of hints.
				action: z.string(),
				// 4. Loose types with no limits or descriptions: "data" could be a note,
				//    an ID or anything else, and nothing says which.
				data: z.any(),
			}),
			// 5. No outputSchema: there is no structured result for code or a widget to read.
			// 6. No annotations: by the spec's defaults the host must assume it may destroy
			//    data and reach the outside world, even when it only lists notes.
		},
		async ({ action }) => {
			// 7. An opaque error the model can't act on: what went wrong, and what next?
			if (action !== "list") throw new Error("ERR_400");
			// 8. Plain text only, and an empty "success" that hides whether anything exists.
			return { content: [{ type: "text", text: "ok" }] };
		},
	);
}
