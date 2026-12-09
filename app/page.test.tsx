import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

vi.mock("@/features/auth/server", () => ({ getCurrentUser: async () => null }));

import Home from "@/app/page";

test("홈 화면은 URL 입력란과 변환 버튼, 빈 상태를 보여준다", async () => {
  render(await Home());

  expect(
    screen.getByRole("heading", { level: 1, name: "웹 페이지를 Markdown으로" })
  ).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "웹 페이지 URL" })).toHaveValue("");
  expect(screen.getByRole("button", { name: "변환" })).toBeEnabled();
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();
  expect(screen.getByText("아직 변환한 페이지가 없어요")).toBeInTheDocument();
});
