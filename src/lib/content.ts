import { cache } from "react";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import home from "@/content/home.json";
import { splitNote } from "./frontmatter";

export const getContent = cache(async () => {
  const dir = path.join(process.cwd(), "content/articles");
  const entries = await readdir(dir).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const notes = await Promise.all(
    entries
      .filter((name) => name.endsWith(".md"))
      .map(async (name) => {
        const { properties, markdown } = splitNote(
          await readFile(path.join(dir, name), "utf8"),
        );
        const slug = name.slice(0, -3);
        return {
          id: slug,
          slug,
          title: String(properties.title),
          date: properties.date as string | null,
          published: properties.published === true,
          cover:
            typeof properties.cover === "string" &&
            /^\/published-media\/[a-f0-9]{64}\.(png|jpe?g|gif|webp|avif)$/.test(
              properties.cover,
            )
              ? {
                  src: properties.cover,
                  alt:
                    typeof properties.coverAlt === "string"
                      ? properties.coverAlt
                      : "",
                }
              : undefined,
          markdown,
        };
      }),
  );
  return { home, articles: notes.filter((note) => note.published) };
});

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}

export function defaultShareImage() {
  return {
    url: new URL("/mountain-view.jpg", siteUrl()),
    width: 1254,
    height: 710,
    alt: "바위 위에 서서 구름에 둘러싸인 산을 바라보는 남자의 뒷모습",
  };
}
