import Link from "next/link";
import { PixelPortrait } from "@/components/pixel-portrait";
import { getContent } from "@/lib/content";
import { sortArticles } from "@/lib/types";

export const dynamic = "force-dynamic";
export default async function Home() {
  const data = await getContent();
  const articles = sortArticles(data.articles);
  return (
    <main id="main" className="home content-column">
      <h1 id="top" className="sr-only">
        Donghyeon Jeong
      </h1>
      <PixelPortrait />
      <section id="thoughts" aria-label="글 목록">
        <ul className="article-list">
          {articles.map((a) => (
            <li key={a.id}>
              <Link href={"/thoughts/" + a.slug}>
                <span>{a.title}</span>
                {a.date && (
                  <time dateTime={a.date}>{a.date.replaceAll("-", ". ")}</time>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <footer className="site-footer">
        <form
          className="newsletter-form"
          action={data.home.links.subscribeForm}
          method="post"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="뉴스레터 구독"
        >
          <input type="hidden" name="source" value="embed" />
          <label className="sr-only" htmlFor="newsletter-email">
            이메일 주소
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            placeholder="Your email"
            autoComplete="email"
            inputMode="email"
            required
          />
          <button type="submit" title="Substack에서 구독 계속하기">
            Subscribe
          </button>
        </form>
        <p className="site-copyright">Copyright © 2026 Donghyeon Jeong</p>
      </footer>
    </main>
  );
}
