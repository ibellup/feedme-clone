import { Defuddle } from "defuddle/node";
import { parseHTML } from "linkedom";

import type { ConvertedDocument } from "./converted-document";

/** The page could not be fetched or no article body could be extracted. */
export class ExtractError extends Error {}

const FETCH_TIMEOUT_MS = 15_000;

function parsePageUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new ExtractError("invalid url");
  }
  if (!/^https?:$/.test(url.protocol) || !url.hostname.includes(".")) {
    throw new ExtractError("invalid url");
  }
  return url;
}

async function fetchHtml(url: URL): Promise<string> {
  let res: Response;
  try {
    res = await fetch(url.href, {
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        accept: "text/html,application/xhtml+xml",
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      },
    });
  } catch {
    throw new ExtractError("no response");
  }
  if (!res.ok) throw new ExtractError(`status ${res.status}`);
  if (!/html/i.test(res.headers.get("content-type") ?? "")) {
    throw new ExtractError("not html");
  }
  return res.text();
}

export async function extractDocument(rawUrl: string): Promise<ConvertedDocument> {
  const url = parsePageUrl(rawUrl);
  const html = await fetchHtml(url);
  const { document } = parseHTML(html);
  const result = await Defuddle(document, url.href, { markdown: true });
  const markdown = (result.contentMarkdown ?? result.content ?? "").trim();
  if (!markdown) throw new ExtractError("empty content");
  return {
    url: url.href,
    title: result.title?.trim() ?? "",
    author: result.author?.trim() ?? "",
    site: result.site?.trim() ?? "",
    published: result.published?.trim() ?? "",
    wordCount: result.wordCount ?? 0,
    markdown,
  };
}
