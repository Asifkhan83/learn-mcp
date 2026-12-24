import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-03",
		// This step was created on 2026-12-23 (UTC). The runtime that comes with the pinned
		// Cloudflare tools supports dates up to 2026-12-22, so that is the newest usable one.
		// No Node.js compatibility flag is needed: it is on by default from 2026-08-04.
		compatibilityDate: "2026-12-22",
		entrypoint,
		env: {
			// The notes store. Every copy of the Worker reads and writes this one namespace,
			// so a note saved through one copy is there for the next request, whichever copy
			// answers it. The id is the namespace learn-mcp-step-03-notes (not a secret).
			// Local dev and tests still use a local copy, so they never touch real notes.
			NOTES: bindings.kv({ id: "f1d2e5e85bdb40a3a18e0f5e5478f3b5" }),
		},
	},
});
