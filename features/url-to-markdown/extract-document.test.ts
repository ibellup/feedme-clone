// @vitest-environment node
import { afterEach, describe, expect, test, vi } from "vitest";

import { ExtractError, extractDocument } from "./extract-document";

const ARTICLE = `<!doctype html><html><head>
<title>Ignored tab title</title>
<meta property="og:title" content="Markdown Basics">
<meta property="og:site_name" content="Example Docs">
<meta name="author" content="Jane Doe">
<meta property="article:published_time" content="2024-12-05T10:00:00Z">
</head><body>
<nav><a href="/">Home</a> <a href="/about">About</a></nav>
<article>
<h1>Markdown Basics</h1>
<p>Markdown is a lightweight markup language for creating formatted text using a plain-text editor. It was created in 2004 by John Gruber with Aaron Swartz.</p>
<h2>Syntax</h2>
<p>Paragraphs are separated by blank lines, and <code>inline code</code> uses backticks. Writers can focus on content instead of formatting.</p>
<ul><li>First item in the list explains how headings are written with hash marks.</li><li>Second item in the list explains how emphasis uses asterisks around words.</li></ul>
<p>Lists, links, quotes, and tables are all supported by most renderers, which makes it a popular choice for documentation.</p>
</article>
<footer>Copyright footer</footer>
</body></html>`;

function mockFetch(response: Response | Error) {
  const fn = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

const html = (body: string, init: ResponseInit = {}) =>
  new Response(body, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
    ...init,
  });

afterEach(() => vi.unstubAllGlobals());

describe("extractDocument", () => {
  test("받은 HTML에서 defuddle로 본문 Markdown과 메타데이터를 추출한다", async () => {
    const fetchMock = mockFetch(html(ARTICLE));

    const doc = await extractDocument("https://docs.example.com/markdown");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://docs.example.com/markdown",
      expect.anything()
    );
    expect(doc.url).toBe("https://docs.example.com/markdown");
    expect(doc.title).toBe("Markdown Basics");
    expect(doc.site).toBe("Example Docs");
    expect(doc.author).toBe("Jane Doe");
    expect(doc.published).toContain("2024-12-05");
    expect(doc.markdown).toContain("## Syntax");
    expect(doc.markdown).toContain("`inline code`");
    expect(doc.markdown).toMatch(/^- First item in the list explains/m);
    expect(doc.markdown).not.toContain("Copyright footer");
    expect(doc.wordCount).toBeGreaterThan(30);
  });

  test.each(["", "not a url", "react.dev/blog", "ftp://example.com/a", "https://localhost"])(
    "URL 형식이 아닌 값 %j는 요청 없이 ExtractError로 거절한다",
    async (value) => {
      const fetchMock = mockFetch(html(ARTICLE));
      await expect(extractDocument(value)).rejects.toBeInstanceOf(ExtractError);
      expect(fetchMock).not.toHaveBeenCalled();
    }
  );

  test("응답이 없으면 ExtractError다", async () => {
    mockFetch(new TypeError("fetch failed"));
    await expect(extractDocument("https://example.com/a")).rejects.toBeInstanceOf(
      ExtractError
    );
  });

  test("오류 상태 코드면 ExtractError다", async () => {
    mockFetch(html(ARTICLE, { status: 404 }));
    await expect(extractDocument("https://example.com/a")).rejects.toBeInstanceOf(
      ExtractError
    );
  });

  test("HTML이 아니면 ExtractError다", async () => {
    mockFetch(
      new Response('{"a":1}', { headers: { "content-type": "application/json" } })
    );
    await expect(extractDocument("https://example.com/a")).rejects.toBeInstanceOf(
      ExtractError
    );
  });

  test("본문을 추출하지 못하면 ExtractError다", async () => {
    mockFetch(html("<!doctype html><html><head><title>App</title></head><body><div id=root></div></body></html>"));
    await expect(extractDocument("https://example.com/a")).rejects.toBeInstanceOf(
      ExtractError
    );
  });
});
