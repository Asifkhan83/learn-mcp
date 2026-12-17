import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-02",
		// The day this step was created, in UTC (a local date ahead of UTC is rejected).
		// No Node.js compatibility flag is needed: it is on by default from 2026-08-04.
		compatibilityDate: "2026-12-17",
		entrypoint,
	},
});
