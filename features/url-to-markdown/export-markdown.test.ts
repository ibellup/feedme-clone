import { describe, expect, test } from "vitest";

import type { ConvertedDocument } from "./converted-document";
import {
  buildExportMarkdown,
  buildLlmText,
  displayTitle,
  exportFileName,
  planLlmOpen,
} from "./export-markdown";

const doc: ConvertedDocument = {
  url: "https://react.dev/blog/2024/12/05/react-19",
  title: "React v19",
  author: "The React Team",
  site: "React",
  published: "2024-12-05",
  wordCount: 4165,
  markdown: "## What's new\n\nBody text.",
};

describe("내보내는 Markdown", () => {
  test("첫 줄은 # 제목, 그 아래 출처와 저자, 이어서 본문이 온다", () => {
    expect(buildExportMarkdown(doc)).toBe(
      "# React v19\n\n> 출처: https://react.dev/blog/2024/12/05/react-19\n> 저자: The React Team\n\n## What's new\n\nBody text.\n"
    );
  });

  test("저자가 없으면 저자 줄을 쓰지 않는다", () => {
    expect(buildExportMarkdown({ ...doc, author: "" })).toBe(
      "# React v19\n\n> 출처: https://react.dev/blog/2024/12/05/react-19\n\n## What's new\n\nBody text.\n"
    );
  });

  test("제목이 없으면 원본 URL의 도메인을 제목으로 쓴다", () => {
    expect(displayTitle({ url: "https://www.example.com/a/b", title: "  " })).toBe(
      "www.example.com"
    );
    expect(buildExportMarkdown({ ...doc, title: "" })).toMatch(/^# react\.dev\n/);
  });
});

describe(".md 파일 이름", () => {
  test("제목에서 파일 이름에 쓸 수 없는 문자를 뺀다", () => {
    expect(
      exportFileName({ url: doc.url, title: 'A/B: "C" <D>? *E* | F\\G' })
    ).toBe("AB C D E  FG.md");
  });

  test("제목이 비거나 금지 문자뿐이면 도메인을 쓴다", () => {
    expect(exportFileName({ url: doc.url, title: "" })).toBe("react.dev.md");
    expect(exportFileName({ url: doc.url, title: "///" })).toBe("react.dev.md");
  });
});

describe("AI로 넘기는 텍스트", () => {
  test("프롬프트, 빈 줄, 내보내는 Markdown 순서다", () => {
    expect(buildLlmText("요약해줘", "# T\n")).toBe("요약해줘\n\n# T\n");
  });

  test("프롬프트가 없거나 공백뿐이면 생략한다", () => {
    expect(buildLlmText("", "# T\n")).toBe("# T\n");
    expect(buildLlmText("   ", "# T\n")).toBe("# T\n");
  });
});

describe("AI로 열기 방식", () => {
  test("짧은 텍스트는 서비스별 q 파라미터로 미리 채운다", () => {
    expect(planLlmOpen("ChatGPT", "요약해줘\n\n# T")).toEqual({
      mode: "prefill",
      url: "https://chatgpt.com/?q=%EC%9A%94%EC%95%BD%ED%95%B4%EC%A4%98%0A%0A%23%20T",
    });
    expect(planLlmOpen("Claude", "hi")).toEqual({
      mode: "prefill",
      url: "https://claude.ai/new?q=hi",
    });
  });

  test("인코딩된 열기 URL이 8,000자를 넘으면 빈 새 대화와 클립보드 방식으로 바꾼다", () => {
    // "https://claude.ai/new?q=" is 24 chars, so 7,976 ASCII chars land exactly on 8,000.
    expect(planLlmOpen("Claude", "a".repeat(7976)).mode).toBe("prefill");
    expect(planLlmOpen("Claude", "a".repeat(7977))).toEqual({
      mode: "clipboard",
      url: "https://claude.ai/new",
    });
    expect(planLlmOpen("ChatGPT", "가".repeat(3000))).toEqual({
      mode: "clipboard",
      url: "https://chatgpt.com/",
    });
  });
});
