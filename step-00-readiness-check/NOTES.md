# Step 00 notes: readiness check
 
 Done When I have passed All 7 checks and document them here. 

## Tool versions

Checked on 2026-12-05 and 2026-12-06 on Windows 11, in `D:\learn-mcp`.

| Tool | Version | Meets the requirement? |
| --- | --- | --- |
| Node.js | v24.22.2 (upgraded from v24.11.1) | Yes, 24.22.1 or later |
| npm | 11.13.0 | Yes |
| git | 2.54.0.windows.1 | Yes |
| Wrangler (`npx wrangler --version`) | 4.171.0 | Yes |

Remotes: `origin` is my fork (Asifkhan83/learn-mcp), and `upstream` is panaversity/learn-mcp.

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Forked and cloned in GitHub Desktop; commit, tag and push pending (this file) | |
| 2. The terminal | Yes. A `$env:` variable lives only in that PowerShell session | |
| 3. Reading TypeScript | Yes, on retry. Weak spot: `async` / `await` | 14.8 Async and await (to read) |
| 4. HTTP, JSON and APIs | Yes, on retry. Weak spot: the `Authorization: Bearer` header and 401 vs 403 | 14.7 JSON and REST APIs |
| 5. SQL basics | Yes. I first mixed up the primary key (`customers.id`, not `name`) | |
| 6. Keeping secrets safe | Yes, on retry. Local: `.dev.vars`. Production: `wrangler secret put`. A leaked key: rotate first | 14.7 "Where does the key go?", 17.8 "Where do the secrets live?" |
| 7. Working with Claude in a Claude project | Yes. The `build-mcp-server` skill says a remote server over HTTP; I compared Claude's real access with my settings; there are no commits I didn't make | |

## Reflection

- What I learned: How to fork a repository and set up GitHub Desktop, run commands in the terminal, and read through outputs and error messages. I also picked up the basics of SQL and HTTP.
- What was hard, and how I got past it: Wrapping my head around async/await and how the fetch function works. How I got past it: First understand it and then implement it in step 00.
- What I will learn next on my own: Getting more comfortable with TypeScript and Wrangler, and setting up my Cloudflare account.
