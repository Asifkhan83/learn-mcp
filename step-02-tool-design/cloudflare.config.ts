import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-02",
		// The day this step was created, in UTC (a local date ahead of UTC is rejected).
		// No Node.js compatibility flag is needed: it is on by default from 2026-08-04.
		compatibilityDate: "2026-12-17",
		entrypoint,
		env: {
			// The notes store. Every copy of the Worker reads and writes this one namespace,
			// so a note saved through one copy is there for the next request, whichever copy
			// answers it. The id is the namespace learn-mcp-step-02-notes (not a secret).
			// Local dev and tests still use a local copy, so they never touch real notes.
			NOTES: bindings.kv({ id: "eea7ab2fd1a948a4bb8f153591e19a0d" }),
		},
	},
});
