import {
	type McpServer,
	ResourceNotFoundError,
	ResourceTemplate,
} from "@modelcontextprotocol/server";
import { formatNote, getNote, listNotes, NOTE_ID_PATTERN } from "./notes.ts";

// Each note as a resource: read-only data at a fixed address, note://{id}. The app or the
// user attaches it to a chat; the model doesn't call it. The get_note tool stays, because
// clients differ in whether and how they show resources.

// resources/list shows only the newest notes. The SDK's list callback has no paging, and a
// picker with hundreds of notes helps nobody. Older notes stay readable at their note://
// address, and the list_notes tool pages through all of them.
const LISTED_NOTES = 50;

export function registerResources(server: McpServer): void {
	server.registerResource(
		"customer-note",
		new ResourceTemplate("note://{id}", {
			list: async () => {
				const { notes } = await listNotes(LISTED_NOTES);
				return {
					resources: notes.map((note) => ({
						uri: `note://${note.id}`,
						name: note.id,
						// What a person sees in the attach menu, so lead with the customer.
						title: `${note.customer}, ${note.createdAt.slice(0, 10)}`,
						description: note.preview,
					})),
				};
			},
		}),
		{
			title: "Customer note",
			description: "One customer note in full, by its ID.",
			mimeType: "text/plain",
		},
		// Reading changes nothing: an app may read a resource at any time, more than once,
		// without asking anyone, so a side effect here would be hidden.
		async (uri, { id }) => {
			// A malformed ID and a missing note get the same answer. The spec wants an error
			// here (-32602), never an empty result, which could also mean "an empty note".
			const note = typeof id === "string" && NOTE_ID_PATTERN.test(id) ? await getNote(id) : null;
			if (!note) throw new ResourceNotFoundError(uri.href);
			return {
				contents: [{ uri: uri.href, mimeType: "text/plain", text: formatNote(note) }],
			};
		},
	);
}
