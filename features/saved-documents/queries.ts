import { createClient } from "@/lib/supabase/server";

import { fromRow, type SavedDocument, type SavedDocumentSummary } from "./saved-document";

/** The signed-in user's saved documents, newest save first. RLS returns only the owner's rows. */
export async function listSavedDocuments(): Promise<SavedDocumentSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_documents")
    .select("id, url, title, site, saved_at")
    .order("saved_at", { ascending: false });
  if (error) throw new Error("저장한 글을 불러오지 못했어요.");
  return data.map((row) => ({
    id: row.id,
    url: row.url,
    title: row.title,
    site: row.site,
    savedAt: row.saved_at,
  }));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** One saved document, or null when it doesn't exist or belongs to someone else (RLS hides it). */
export async function getSavedDocument(id: string): Promise<SavedDocument | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_documents")
    .select("id, url, title, author, site, published, word_count, markdown, saved_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("저장한 글을 불러오지 못했어요.");
  return data ? fromRow(data) : null;
}
