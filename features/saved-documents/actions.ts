"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import type { DocumentSnapshot } from "./saved-document";

export type ActionResult = { ok: true } | { ok: false };

/**
 * Saves the conversion result as shown, without fetching the page again.
 * The same URL replaces the user's existing row and moves it to the top.
 */
export async function saveDocument(doc: DocumentSnapshot): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub || typeof doc?.url !== "string" || typeof doc.markdown !== "string") {
    return { ok: false };
  }

  // user_id defaults to auth.uid() in the database, so the conflict is always with the caller's own row.
  const { error } = await supabase.from("saved_documents").upsert(
    {
      url: doc.url,
      title: doc.title ?? "",
      author: doc.author ?? "",
      site: doc.site ?? "",
      published: doc.published ?? "",
      word_count: Number.isFinite(doc.wordCount) ? Math.trunc(doc.wordCount) : 0,
      markdown: doc.markdown,
      saved_at: new Date().toISOString(),
    },
    { onConflict: "user_id,url" }
  );
  if (error) return { ok: false };

  revalidatePath("/saved");
  return { ok: true };
}

/** Permanently deletes one of the caller's saved documents. Someone else's row matches nothing. */
export async function deleteSavedDocument(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_documents")
    .delete()
    .eq("id", id)
    .select("id");
  if (error || !data?.length) return { ok: false };

  revalidatePath("/saved");
  return { ok: true };
}
