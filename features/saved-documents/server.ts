// Server-only public API: reads go through the server Supabase client under RLS.
export { SavedDocumentList } from "./components/saved-document-list";
export { SavedDocumentNotFound } from "./components/saved-document-not-found";
export { getSavedDocument, listSavedDocuments } from "./queries";
export type { SavedDocument, SavedDocumentSummary } from "./saved-document";
