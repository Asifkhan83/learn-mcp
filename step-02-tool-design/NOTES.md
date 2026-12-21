# Step 02 notes: Designing Good Tools

Live server: https://learn-mcp-step-02.asifkhan83.workers.dev/mcp
Route: FDE Hackathon
Hours: in class 2 h · at home 8 h · total 10 h

## What I built and how to run it

I have build notes toolset i.e list_notes, get_note, create_note and delete_note. This toolset store in Cloudflare Worker KV.

Run these from inside `step-02-tool-design/`:

| What | Command |
| --- | --- |
| Install | `npm install` |
| Run locally (http://localhost:5173/mcp) | `npm run dev` |
| Type-check | `npm run typecheck` |
| Tests (in the Workers runtime) | `npm test` |
| Deploy (Claude runs it, I approve) | `npm run deploy` |

Files: `src/notes.ts` (the KV store: note schema, IDs, create, get, list, delete), `src/tools.ts` (the four tools), `src/index.ts` (the handler, built once, and the per-request server), `src/bad-tools.ts` (a deliberately bad tool, never registered), `test/index.test.ts` (8 tests), `test/concurrency.test.ts` (20 concurrent `create_note` calls), `test/mcp.ts` (request helper). KV namespace: `learn-mcp-step-02-notes`.

## My decisions

<!-- Check each one, then add or change anything in your own words. -->

- A note is `{ id, customer, text, tags, createdAt }`. I chose the field name `customer`, and no customer filter on `list_notes` in this step.
- Note IDs look like `n_<reversed timestamp>_<6 random characters>`, so KV, which lists keys alphabetically, lists the newest notes first. Each key stores a short summary as metadata, so `list_notes` needs no extra reads.
- Input limits: `customer` 1 to 100 characters, `text` 1 to 2,000, up to 5 lowercase tags; `list_notes` takes `limit` 1 to 50 (default 20) and a `cursor`.
- Annotations: `list_notes` and `get_note` are read-only; `create_note` is not destructive; `delete_note` is destructive and idempotent. A missing note returns `isError: true` with a hint the model can act on (call `list_notes`).
- Note text is returned fenced as user data, so the model treats it as information, not instructions.
- Delete confirmation: Claude first deleted without asking because the connector was on Always allow. I set read tools to Always allow and `delete_note` to Always ask; now Claude and ChatGPT both ask before deleting. Annotations are hints to the host, not a guarantee.
- Versions kept from step 01: `agents` 0.36.0, `@modelcontextprotocol/server` 2.4.0, `zod` 4.6.7. `compatibilityDate` 2026-12-17 (UTC).

## Tool design comparison

See [tool-design-comparison.md](tool-design-comparison.md) (the eight mistakes in `src/bad-tools.ts`, in my words).

## Testing in Claude and ChatGPT

- Both clients picked the right notes tool for every test prompt, and a general advice question called no tool.
- `claude.png`: Claude's approval card before `delete_note`.
- `chatgpt.png`: ChatGPT's "Allow…" prompt before permanently deleting a note.

## Practice

Practice: 1 B, 2 D, 3 B, 4 D, 5 C, 6 B, 7 D, 8 A, 9 D, 10 C, 11 D, 12 C, 13 B, 14 C, 15 C

<!-- Optional: notes on the answers you got wrong and what you learned in the defend round. -->

## Reflection

- **What I learned:** I have learned tool definition and its description, input schemas (enums, required fields, formats), return structured readable content for human and machine, when to split tools and when to  merge tools, how to use tool annotations for safe permissions, how to identify errors and fix these errors. Stateless server store data and every Worker copy can read it. This data not store in worker memory.
- **What was hard, and how I got past it:** I had confusion Typescript types vs Zod Schema? First understand it then how whole bootcamp is working on this.
- **What I will learn next on my own:** I want to understand, how Stateless Server is working and where is worker memory store.
