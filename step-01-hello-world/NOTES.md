# Step 01 notes: Hello World, a minimal remote MCP server on Cloudflare

Live server: https://learn-mcp-step-01.asifkhan83.workers.dev/mcp
Route: FDE Hackathon
Hours: in class 3 h · at home 7 h 15 m · total 10 h 15 m

## What I built and how to run it

<!-- In your own words: what the server is, what the two tools do, and why the handler is built once while the server is built per request. -->

Run these from inside `step-01-hello-world/`:

| What | Command |
| --- | --- |
| Install | `npm install` |
| Run locally (http://localhost:5173/mcp) | `npm run dev` |
| Type-check | `npm run typecheck` |
| Tests (in the Workers runtime) | `npm test` |
| Inspect locally | `npx @modelcontextprotocol/inspector@2.19.0 --web`, add `http://localhost:5173/mcp` as **streamable-http**, Protocol Era **Modern** |
| Deploy (Claude runs it, I approve) | `npm run deploy` |

Files: `src/index.ts` (the handler, built once, and the `createServer` factory, called per request), `src/tools.ts` (`greet` and `get_time`), `test/index.test.ts` (tools listed, greet, bad time zone, 404), `test/concurrency.test.ts` (20 concurrent `greet` calls), `test/mcp.ts` (a helper that sends one 2026-07-28 request).

## My decisions

<!-- Check each one, then add or change anything in your own words. -->

- Versions checked on npm on 2026-12-12 and pinned: `agents` 0.36.0, `@modelcontextprotocol/server` 2.4.0 (the version `agents` asks for as a peer, not npm's latest 2.5.0 or the 2.3.1 in Cloudflare's docs), `zod` 4.6.7.
- `cf init` 1.1.0 scaffolds with Vite+ 1.4.0, which has a high-severity advisory (GHSA-p79r-mf8q-r78h), so I moved to `vite-plus` 1.10.0. `npm audit` shows 0 vulnerabilities.
- Scaffolded in a scratch folder and copied the files in, so `cf init` could not touch the bootcamp's README.
- `compatibilityDate` is 2026-12-12 (UTC), with no `nodejs_compat` flag.
- Both tools are `readOnlyHint: true`; `get_time` is not idempotent because its answer changes. A bad time zone returns `isError: true` with a hint the model can act on, not an exception.
- The Inspector defaults to the legacy (2025) protocol; I set Protocol Era to Modern to test the 2026-07-28 path.
- Break experiments (reverted): one module-level `McpServer` still passed the concurrency test, because `greet` keeps no state; a module-level `lastName` variable failed it (User1 got User20's greeting).

## Connecting from Claude and ChatGPT

- Claude: claude.ai/customize/connectors → **+ Add** → **Add custom connector** → URL above → Sign-in method **No sign-in** → **Add**; turn it on in a chat under **+** → **Connectors**. Screenshot: `claude.png`.
- ChatGPT: chatgpt.com/plugins → **+** → **Add custom MCP server** → URL above → **No authentication** → **Create as a plugin** → install, then **@** it in a chat. Screenshot: `chatgpt.png`.

## Practice

Practice: 1 B, 2 D, 3 A, 4 C, 5 A, 6 C, 7 B, 8 D, 9 B, 10 C, 11 D, 12 C, 13 A, 14 A, 15 D

Notes on two answers:

- **Q1 (B).** In Cloudflare Workers, anything created at module level lives as long as the isolate and gets shared across every concurrent request it handles. That is the core reason B is right, though real-world testing adds an important nuance: on SDK 2.4.0, a shared McpServer didn't actually mix up greet replies on its own, whereas a module-level variable holding request data did, causing "User1" to get "User20"'s response.

  So the precise rule is simple: nothing request-specific belongs at module level. Building a fresh server inside createMcpHandler's per-request factory isn't just about the McpServer instance itself; it's the structural guardrail that guarantees no request state can leak across users.
- **Q6 (C).** Cloudflare checks compatibilityDate against UTC, not your local clock. At 2 a.m. in Karachi (UTC+5), your calendar has already rolled over to the next day while UTC is still sitting at 9 p.m. the night before, just like when my clock showed the 13th while UTC was still on the 12th. To Cloudflare's validator, that local date looks like it's in the future, so set compatibilityDate to today's date in UTC.

## Reflection

- **What I learned:** An MCP Host is the AI application you interact with, like Claude.ai or ChatGPT. Inside the host, an MCP Client handles communication over the MCP protocol, while the MCP Server (such as a Cloudflare Worker) provides tools and resources to the host.

  Remote servers use Streamable HTTP and work with web and mobile apps like Claude.ai or ChatGPT, while local servers use stdio and run directly on my laptop. When building tools, I define each one with a name, a description, and an input schema (along with an optional output schema), which the model uses to decide which tool to call and what arguments to pass.

  I also learned how stateless servers work: they only have information about the current request and keep no record of previous ones. Running them on a serverless platform is cost-efficient because you only pay while a request is actively being processed; once the job finishes, it shuts down automatically. Each request gets a fresh `McpServer` from the factory, while the Worker isolate itself is reused for many requests, so nothing request-specific may live at module level. Finally, I learned to test each tool locally using the MCP Inspector, and then connect the live server to Claude.ai and ChatGPT to verify everything works end-to-end.

- **What was hard, and how I got past it:** Figuring out how to add and configure a new server inside the MCP Inspector was tricky at first. I got past it by working through the setup step-by-step with Claude until it connected properly.

- **What I will learn next on my own:** Next, I want to build my own custom tools and test them with the MCP Inspector. I also plan to add my own prompts and compare my version against the original repo to see the difference.
