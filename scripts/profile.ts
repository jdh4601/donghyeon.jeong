import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { splitNote } from "../src/lib/frontmatter";

export function readProfile(
  folder: string,
  render: (file: string, markdown: string) => string,
) {
  function read(name: string) {
    return splitNote(fs.readFileSync(path.join(folder, name + ".md"), "utf8"));
  }
  const aboutFile = path.join(folder, "About.md");
  const about = /^(?:## Intro[ \t]*\r?\n)?([\s\S]+?)\r?\n## About[ \t]*\r?\n([\s\S]+)$/.exec(
    read("About").markdown.trim(),
  );
  if (!about || !about[1].trim() || !about[2].trim())
    throw Error("About.md requires an introduction followed by ## About");

  const art = read("Artwork");
  const field = z.string().trim().min(1);
  const artwork = z
    .object({
      artist: field,
      title: field,
      years: field,
      alt: field,
      caption: field,
      originalCaption: field,
    })
    .parse(art.properties);
  const [embed, ...description] = art.markdown.trim().split(/\r?\n/);
  const image = render(path.join(folder, "Artwork.md"), embed).match(
    /^!\[.*\]\((\/published-media\/[^)]+)\)$/,
  )?.[1];
  if (!image || !description.join("").trim())
    throw Error("Artwork.md requires a local image and description");
  const url = z.url({ protocol: /^https$/ });
  const links = z
    .object({
      GitHub: url,
      LinkedIn: url,
      Substack: url,
      email: z.email(),
      subscribe: url,
    })
    .parse(read("Links").properties);
  const subscribeForm = new URL("/api/v1/free?nojs=true", links.subscribe).href;
  return {
    intro: render(aboutFile, about[1].trim()),
    about: render(aboutFile, about[2].trim()),
    image,
    caption: artwork.originalCaption,
    artwork: { ...artwork, description: description.join("\n").trim() },
    links: { ...links, subscribeForm },
  };
}
