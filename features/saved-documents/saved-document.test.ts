import { expect, test } from "vitest";

import { summaryLabels } from "./saved-document";

test("메타데이터가 있으면 목록 항목은 제목과 사이트를 그대로 보여준다", () => {
  expect(
    summaryLabels({
      url: "https://blog.example.com/post",
      title: "글 제목",
      site: "Example Blog",
      savedAt: "2026-12-09T03:00:00Z",
    })
  ).toEqual({ title: "글 제목", site: "Example Blog", savedDate: "2026년 12월 9일" });
});

test("제목과 사이트가 빠진 항목은 도메인으로 대신해 깨지지 않는다", () => {
  const labels = summaryLabels({
    url: "https://blog.example.com/post",
    title: "  ",
    site: "",
    savedAt: "2026-12-09T03:00:00Z",
  });
  expect(labels.title).toBe("blog.example.com");
  expect(labels.site).toBe("blog.example.com");
});
