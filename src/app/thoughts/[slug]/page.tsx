import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { Prose } from "@/components/prose";
import { siteUrl } from "@/lib/content";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function findPublishedArticle(routeSlug: string) {
  let slug: string;
  try {
    slug = decodeURIComponent(routeSlug).normalize("NFC");
  } catch {
    return undefined;
  }
  const { articles } = await getContent();
  return articles.find(
    (article) => article.published && article.slug.normalize("NFC") === slug,
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await findPublishedArticle(slug);
  if (!a) return { title: "글을 찾을 수 없습니다", robots: { index: false } };
  const description = a.markdown
    .replace(/<[^>]+>|[>#*\[\]()`]/g, "")
    .slice(0, 150);
  const images = a.cover
    ? [{ url: new URL(a.cover.src, siteUrl()), alt: a.cover.alt }]
    : undefined;
  return {
    title: a.title,
    description,
    alternates: { canonical: `${siteUrl()}/thoughts/${a.slug}` },
    openGraph: {
      title: a.title,
      description,
      type: "article",
      images,
      ...(a.date ? { publishedTime: a.date } : {}),
    },
    twitter: images
      ? { card: "summary_large_image", title: a.title, description, images }
      : undefined,
  };
}
export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = await findPublishedArticle(slug);
  if (!a) notFound();
  const { articles } = await getContent();
  const links = Object.fromEntries(
    articles
      .filter((a) => a.published)
      .map((a) => [a.id.replaceAll("-", ""), a.slug]),
  );
  return (
    <main id="main" className="article-page content-column">
      <article>
        <header className="article-header">
          <Link className="back-link" href="/#thoughts">
            ← thoughts
          </Link>
          <h1>{a.title}</h1>
          {a.date && (
            <time dateTime={a.date}>{a.date.replaceAll("-", ". ")}</time>
          )}
          {a.cover && (
            <img
              className="article-cover"
              src={a.cover.src}
              alt={a.cover.alt}
            />
          )}
        </header>
        <Prose
          markdown={a.markdown}
          links={links}
          leadImageWidth={
            a.id.replaceAll("-", "") === "40b0690db3a68020a732e40401462c74"
              ? 240
              : undefined
          }
        />
      </article>
      <footer className="article-end">
        <Link href="/#thoughts" className="article-list-return">
          ← 목록으로 돌아가기
        </Link>
      </footer>
    </main>
  );
}
