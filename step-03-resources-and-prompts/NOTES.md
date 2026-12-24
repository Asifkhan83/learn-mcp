# Step 03 notes: Resources and Prompts

Live server: https://learn-mcp-step-03.asifkhan83.workers.dev/mcp
Route: FDE Hackathon
Hours: in class 1 h · at home 3.5 h · total 4.5 h

## What I built and how to run it

I have built ready-made references for user tasks: each customer note is a resource (`note://{id}`) that can be attached to a chat. I also built a custom prompt template, `summarize_notes`, for one specific task: summarizing the week's notes.

Run these from inside `step-03-resources-and-prompts/`:

| What | Command |
| --- | --- |
| Install | `npm install` |
| Run locally (http://localhost:5173/mcp) | `npm run dev` |
| Type-check | `npm run typecheck` |
| Tests (in the Workers runtime) | `npm test` |
| Deploy | `npm run deploy` |

New files since step 02: `src/resources.ts` (notes as `note://{id}` resources), `src/prompts.ts` (the `summarize_notes` prompt), `demo/` (request bodies for the curl demo), `test/resources.test.ts`, `test/prompts.test.ts`. KV namespace: `learn-mcp-step-03-notes`.

## Tool, resource or prompt?

| Feature | Kind | Who starts it | Why |
| --- | --- | --- | --- |
| `list_notes` | Tool | The model | It chooses when to look, and pages with a cursor. |
| `get_note` | Tool | The model | It reads a note in the middle of an answer. It gives the same text as the resource, and stays because apps differ in how they show resources. |
| `create_note`, `delete_note` | Tool | The model | They change data, so they need annotations the app can use to ask first. |
| `note://{id}` | Resource | The app or the user | Read-only data at a fixed address. Reading it changes nothing. |
| `summarize_notes` | Prompt | The user | A ready-made request a person picks. It returns instructions for the model, not a summary. |

Nothing needs to move now. `summarize_notes` is the one to revisit in step 10, as a skill.

In my own words:

To find notes, I'll use Tools. If I need a specific work document like a company policy, I'll pull from Resources. And for routine tasks, like pulling last month's sales data, I'll rely on ready-made custom prompts.

## Why MCP prompts are rarely used, and how a skill differs

| | Prompt | Skill over MCP (step 10) |
| --- | --- | --- |
| Who picks it | The user, from a menu | The model, when the task needs it |
| When it loads | When the user runs it | When the model decides it is relevant |
| Across apps | Useless where the app shows no menu for it | Doesn't depend on a person finding a menu item |

What I saw: Claude's model said it had no way to list or run prompts, and I found no menu item for it. It worked only in the MCP Inspector.

## List-changed notification

- `create_note` and `delete_note` call `notify.resourcesChanged()` after a real change.
- I watched it arrive with two terminals: one held `subscriptions/listen` open, the other created a note.
- It reaches only clients whose stream is held by the same copy of the Worker. That is fine here: it only says "the list changed", the note is safe in KV, and a client that missed it sees the note the next time it calls `resources/list`.

## My decisions

- `resources/list` shows the newest 50 notes, because the SDK's list callback has no paging. Older notes can still be read at their `note://` address.
- `list_notes` now returns tags, so the model can pick notes by tag without opening each one.
- The prompt covers the last 7 days, because Stockroom asked for the week's notes. The `tag` is optional.
- The resource and `get_note` share one function that labels a note's text as information, not instructions.
- A missing note returns a not-found error (`-32602`), never an empty result.
- `compatibilityDate` is 2026-12-22, one day before I created the step, because the pinned local runtime rejects 2026-12-23.

## Testing in Claude and ChatGPT

| | Tools | Note as a resource | Prompt |
| --- | --- | --- | --- |
| Claude | Work | No menu item found, but the model listed and read `note://…` when I asked | Not available |
| ChatGPT | Work | It used only `list_notes` | It used only `list_notes` |
| MCP Inspector | Not tested here | Works | Works |

- `claude.png`: Claude reading a note as a resource. `claude-2.png`: Claude can't run the prompt.
- `chatgpt.png`: ChatGPT listing notes by tag.
- `inspector-resource.png` and `inspector-prompt.png`: both on the live server.

## Practice

Practice: 1 C, 2 A, 3 B, 4 C, 5 B, 6 C, 7 C, 8 C, 9 A, 10 B, 11 C, 12 A, 13 D, 14 A, 15 C (6 of 15 right on the first try)

## Reflection

- **What I learned:** I learned to design a server that simplifies how users interact with Claude and ChatGPT, create a KV namespace, and test resources and prompts across Claude, ChatGPT, and the MCP Inspector.
- **What was hard, and how I got past it:** I attempted all 15 questions, got 6 right, and reviewed the answer key to understand these concepts.
- **What I will learn next on my own:** I want to learn how to implement OAuth using Better Auth and Cloudflare D1.
