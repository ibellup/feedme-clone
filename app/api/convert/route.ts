import { ExtractError, extractDocument } from "@/features/url-to-markdown/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
  const url = typeof body?.url === "string" ? body.url : "";
  try {
    const document = await extractDocument(url);
    return Response.json({ document });
  } catch (error) {
    if (error instanceof ExtractError) {
      return Response.json({ error: "extract_failed" }, { status: 422 });
    }
    console.error("convert failed", error);
    return Response.json({ error: "extract_failed" }, { status: 500 });
  }
}
