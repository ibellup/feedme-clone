import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

const saveDocument = vi.fn();
vi.mock("../actions", () => ({ saveDocument: (...args: unknown[]) => saveDocument(...args) }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

import { SaveButton } from "./save-button";

const doc = {
  url: "https://example.com/a",
  title: "제목",
  author: "",
  site: "",
  published: "",
  wordCount: 10,
  markdown: "본문",
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

beforeEach(() => {
  saveDocument.mockReset();
  toast.success.mockReset();
  toast.error.mockReset();
});

test("저장 중에는 버튼이 비활성화되고, 성공하면 알림과 함께 저장됨으로 바뀐다", async () => {
  const pending = deferred<{ ok: boolean }>();
  saveDocument.mockReturnValue(pending.promise);
  render(<SaveButton doc={doc} signedIn />);

  fireEvent.click(screen.getByRole("button", { name: "저장" }));
  expect(await screen.findByRole("button", { name: /저장 중…/ })).toBeDisabled();
  expect(saveDocument).toHaveBeenCalledWith(doc);

  await act(async () => pending.resolve({ ok: true }));
  expect(await screen.findByRole("button", { name: "저장됨" })).toBeDisabled();
  expect(toast.success).toHaveBeenCalledWith("저장했어요");
});

test("저장에 실패하면 오류 알림이 뜨고 다시 누를 수 있다", async () => {
  saveDocument.mockResolvedValue({ ok: false });
  render(<SaveButton doc={doc} signedIn />);

  await act(async () => fireEvent.click(screen.getByRole("button", { name: "저장" })));
  await waitFor(() => expect(toast.error).toHaveBeenCalled());
  expect(await screen.findByRole("button", { name: "저장" })).toBeEnabled();
});

test("로그아웃 상태에서는 저장 버튼 대신 로그인 안내를 보여준다", () => {
  render(<SaveButton doc={doc} signedIn={false} />);
  expect(screen.queryByRole("button", { name: "저장" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "로그인" })).toHaveAttribute("href", "/auth/login");
});
