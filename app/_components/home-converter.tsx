"use client";

import { SaveButton } from "@/features/saved-documents";
import { UrlToMarkdown } from "@/features/url-to-markdown";

/** Puts the save button into the converter's export section. */
export function HomeConverter({ signedIn }: { signedIn: boolean }) {
  return (
    <UrlToMarkdown renderExportAction={(doc) => <SaveButton doc={doc} signedIn={signedIn} />} />
  );
}
