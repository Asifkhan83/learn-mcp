# Tool design comparison: `process` (bad) vs the notes tools (good)

The bad tool is in `src/bad-tools.ts` (never registered). The good tools are in `src/tools.ts`.

**Mistake 1: Vague name:** write clear tool name i.e. get_in note, Claude.ai will search relevant tool. If user command "please create a notes about sale summary" it will use create_note tool.

**Mistake 2: No title and no description:** Model unable to call a tool without clear title and its description. i.e. List Customer Tool, its has clear title and clear description when to you use it and when not to.

**Mistake 3: One tool, four jobs:** set each usage tool instructions such as read, write, edit with permissions.

**Mistake 4: Loose types with no limits or descriptions:** Clearly mentioned text type i.e. String, Min to Max words limit and write a clear description about it.

**Mistake 5: No output schema:** always write output schema in JSON because agent can read and understand it.

**Mistake 6: No annotations:** Annotations are labels. MCP use four hints i.e. readOnlyHint, destructiveHint, idempotentHint and openWorldHint. Host app (Claude.ai and ChatGPT) will read MCP hints and then allow and decline permission.

**Mistake 7: An opaque error the model can't act on:** set parameters, values and constraint for specific task if fail then valid options an expected formats to be used to fix.

**Mistake 8: Plain text only, and an empty success:** Good tool will return Note id and Customer note in structure way while bad tool will return "Ok" no note id and customer note in response.

**Why the good tools get called correctly more often:** Model will good tool based its name and description and give good respone. If your tool name and description is too messy model will wrong tool then response is not good.
