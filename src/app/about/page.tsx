import { notFound } from "next/navigation";
import { Prose } from "@/components/prose";
import { Socials } from "@/components/socials";
import { getContent } from "@/lib/content";
import { compactId, sortArticles } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "about" };

export default async function About() {
  const data = await getContent();
  if (!data.home.intro && !data.home.about) notFound();
  const links = Object.fromEntries(
    sortArticles(data.articles).map((article) => [
      compactId(article.id),
      article.slug,
    ]),
  );
  return (
    <main id="main" className="content-column profile-page">
      <h1 className="sr-only">Donghyeon Jeong</h1>
      <Prose markdown={data.home.intro} links={links} />
      <section id="about" className="text-section">
        <h2>about</h2>
        <div className="bio-panel">
          <Prose markdown={data.home.about} links={links} />
          <Socials />
          <a className="contact-email" href="mailto:donghyun.jeong.main@gmail.com">
            donghyun.jeong.main@gmail.com
          </a>
        </div>
      </section>
    </main>
  );
}
