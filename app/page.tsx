import { ThemeToggle } from "@/features/theme";
import { UrlToMarkdown } from "@/features/url-to-markdown";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-240 px-4 pt-3 pb-10">
      <header className="flex items-center justify-between pt-2 pb-5">
        <div className="flex items-center gap-2 font-semibold">
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md bg-primary font-mono text-[13px] text-primary-foreground"
          >
            M↓
          </span>
          Feedme
        </div>
        <ThemeToggle />
      </header>
      <main>
        <div className="mt-2 mb-4">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            웹 페이지를 Markdown으로
          </h1>
          <p className="mt-1 text-muted-foreground">
            URL을 붙여넣으면 본문만 깔끔하게 추출해 ChatGPT·Claude로 바로 넘겨요.
          </p>
        </div>
        <UrlToMarkdown />
      </main>
    </div>
  );
}
