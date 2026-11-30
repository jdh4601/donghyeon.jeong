import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata = { title: "manifesto" };

export default async function Manifesto() {
  const data = await getContent();
  if (!data.home.manifesto.length) notFound();
  return (
    <main id="main" className="content-column profile-page">
      <h1>manifesto</h1>
      <ol className="principles">
        {data.home.manifesto.map((p, i) => (
          <li key={p.en}>
            <span className="principle-number" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <p lang="en" className="principle-en">
                {p.en}
              </p>
              <p className="principle-ko">{p.ko}</p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
