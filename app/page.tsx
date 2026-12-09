import { getCurrentUser } from "@/features/auth/server";

import { HomeConverter } from "./_components/home-converter";

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <main>
      <div className="mt-2 mb-4">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          웹 페이지를 Markdown으로
        </h1>
        <p className="mt-1 text-muted-foreground">
          URL을 붙여넣으면 본문만 깔끔하게 추출해 ChatGPT·Claude로 바로 넘겨요.
        </p>
      </div>
      <HomeConverter signedIn={user !== null} />
    </main>
  );
}
