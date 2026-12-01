import { readFile } from "node:fs/promises";
import path from "node:path";
import { getContent } from "@/lib/content";
import seedMedia from "@/content/media-manifest.json";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ hash: string }> },
) {
  const { hash } = await params;
  if (!/^[a-f0-9]{64}$/.test(hash)) return new Response(null, { status: 404 });
  const { home, articles } = await getContent();
  const url = "/media/" + hash;
  const media = (
    seedMedia as Record<string, { file: string; contentType: string }>
  )[hash];
  if (
    !media ||
    (home.image !== url &&
      home.image !== "/published-media/" + media.file &&
      !articles.some((article) => article.markdown.includes(url)))
  )
    return new Response(null, { status: 404 });
  return new Response(
    await readFile(path.join(process.cwd(), "src/content/media", media.file)),
    {
      headers: {
        "Content-Type": media.contentType,
        "Cache-Control": "private, no-store",
      },
    },
  );
}
