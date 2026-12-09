import type { ConvertedDocument } from "./converted-document";

export function documentDomain(doc: Pick<ConvertedDocument, "url">): string {
  return new URL(doc.url).hostname;
}

/** The page title, or the source domain when defuddle found no title. */
export function displayTitle(doc: Pick<ConvertedDocument, "url" | "title">): string {
  return doc.title.trim() || documentDomain(doc);
}

/** The clean document used for copy and download (never carries a prompt). */
export function buildExportMarkdown(doc: ConvertedDocument): string {
  const source = [`> 출처: ${doc.url}`];
  if (doc.author.trim()) source.push(`> 저자: ${doc.author.trim()}`);
  return `# ${displayTitle(doc)}\n\n${source.join("\n")}\n\n${doc.markdown.trim()}\n`;
}

// Characters Windows, macOS, and Linux refuse in file names, plus control characters.
const FORBIDDEN_FILE_NAME_CHARS = /[\\/:*?"<>|\u0000-\u001f]/g;

export function exportFileName(doc: Pick<ConvertedDocument, "url" | "title">): string {
  const base = doc.title.replace(FORBIDDEN_FILE_NAME_CHARS, "").trim();
  return `${base || documentDomain(doc)}.md`;
}

/** Prompt, a blank line, then the export Markdown. An empty prompt is omitted. */
export function buildLlmText(prompt: string, exportMarkdown: string): string {
  const trimmed = prompt.trim();
  return trimmed ? `${trimmed}\n\n${exportMarkdown}` : exportMarkdown;
}

export type LlmService = "ChatGPT" | "Claude";

export type LlmOpenPlan =
  | { mode: "prefill"; url: string }
  | { mode: "clipboard"; url: string };

/** Longest encoded open URL we trust both services to prefill. */
export const PREFILL_URL_MAX_LENGTH = 8000;

const NEW_CHAT_URL: Record<LlmService, { empty: string; prefill: string }> = {
  ChatGPT: { empty: "https://chatgpt.com/", prefill: "https://chatgpt.com/?q=" },
  Claude: { empty: "https://claude.ai/new", prefill: "https://claude.ai/new?q=" },
};

/**
 * Short text rides in the URL; longer text goes through the clipboard into an
 * empty new chat so it is never truncated.
 */
export function planLlmOpen(service: LlmService, text: string): LlmOpenPlan {
  const urls = NEW_CHAT_URL[service];
  const url = urls.prefill + encodeURIComponent(text);
  return url.length <= PREFILL_URL_MAX_LENGTH
    ? { mode: "prefill", url }
    : { mode: "clipboard", url: urls.empty };
}
