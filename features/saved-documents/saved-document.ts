/** The conversion result fields a saved document keeps as its snapshot. */
export type DocumentSnapshot = {
  url: string;
  title: string;
  author: string;
  site: string;
  published: string;
  wordCount: number;
  markdown: string;
};

export type SavedDocument = DocumentSnapshot & { id: string; savedAt: string };

export type SavedDocumentSummary = Pick<SavedDocument, "id" | "url" | "title" | "site" | "savedAt">;

export type SavedDocumentRow = {
  id: string;
  url: string;
  title: string;
  author: string;
  site: string;
  published: string;
  word_count: number;
  markdown: string;
  saved_at: string;
};

export function fromRow(row: SavedDocumentRow): SavedDocument {
  return {
    id: row.id,
    url: row.url,
    title: row.title,
    author: row.author,
    site: row.site,
    published: row.published,
    wordCount: row.word_count,
    markdown: row.markdown,
    savedAt: row.saved_at,
  };
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

/** What a list row shows: title or domain, site or domain, and the saved date. */
export function summaryLabels(doc: Pick<SavedDocumentSummary, "url" | "title" | "site" | "savedAt">) {
  const domain = hostname(doc.url);
  return {
    title: doc.title.trim() || domain,
    site: doc.site.trim() || domain,
    savedDate: new Intl.DateTimeFormat("ko-KR", { dateStyle: "long" }).format(new Date(doc.savedAt)),
  };
}
