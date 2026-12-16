import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-01",
		// before
		// Today's date in UTC (a local date ahead of UTC is rejected). No nodejs_compat
		// flag: Node.js compatibility is on by default from 2026-08-04.
		// after
		// Today's date in UTC (a local date ahead of UTC is rejected). No Node.js
		// compatibility flag is needed: it is on by default from 2026-08-04.
		compatibilityDate: "2026-12-12",
		entrypoint,
	},
});
