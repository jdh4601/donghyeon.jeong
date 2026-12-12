// Export only explicitly published notes and their referenced local images.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import { stringify } from "yaml";
import { splitNote } from "../src/lib/frontmatter";

import { readProfile } from "./profile";

const root = fs.realpathSync(process.argv[2]);
const output = process.argv[3] ?? ".";
function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".")) return [];
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : entry.isFile() ? [file] : [];
  });
}
const files = walk(root);
const attachmentDir = process.env.OBSIDIAN_ATTACHMENT_DIR;
const attachments = attachmentDir ? walk(attachmentDir) : [];
const notes = files
  .filter((file) => file.endsWith(".md"))
  .flatMap((file) => {
    const { properties: p, markdown } = splitNote(
      fs.readFileSync(file, "utf8"),
    );
    if (p.published !== true) return [];
    const title = p.title ?? path.basename(file, ".md");
    const slug =
      p.slug ??
      path
        .basename(file, ".md")
        .normalize("NFC")
        .replace(/[^\p{L}\p{N}_-]+/gu, "-")
        .replace(/^-|-$/g, "");
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof slug !== "string" ||
      !/^[\p{L}\p{N}_-]+$/u.test(slug)
    )
      throw Error("Invalid title or slug: " + file);
    const date = p.date ?? null;
    if (
      date !== null &&
      (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    )
      throw Error("Invalid date: " + file);
    const cover = p.cover ?? null;
    const coverAlt = p.coverAlt ?? "";
    if (
      (cover !== null && (typeof cover !== "string" || !cover.trim())) ||
      typeof coverAlt !== "string"
    )
      throw Error("Invalid cover or coverAlt: " + file);
    return [{ file, title, slug, date, markdown, cover, coverAlt }];
  });
if (new Set(notes.map((n) => n.slug.toLowerCase())).size !== notes.length)
  throw Error("Duplicate article slug");
const articles = new Map<string, string>();
const media = new Map<string, Buffer>();
function resolveFile(noteFile: string, target: string, candidates: string[]) {
  const local = path.resolve(path.dirname(noteFile), target);
  const exact = candidates.find(
    (f) => f === local || f === path.resolve(root, target),
  );
  if (exact) return exact;
  const matches = candidates.filter(
    (f) => path.basename(f).normalize() === target.normalize(),
  );
  return matches.length === 1 ? matches[0] : undefined;
}
function imageUrl(noteFile: string, target: string, localFiles: string[]) {
  const file =
    resolveFile(noteFile, target, localFiles) ??
    attachments.find(
      (candidate) => candidate === path.resolve(root, "..", target),
    ) ??
    resolveFile(noteFile, target, attachments);
  if (!file || !/\.(png|jpe?g|gif|webp|avif)$/i.test(file))
    throw Error("Missing or unsupported image in " + noteFile + ": " + target);
  const bytes = fs.readFileSync(file);
  const name =
    createHash("sha256").update(bytes).digest("hex") +
    path.extname(file).toLowerCase();
  media.set(name, bytes);
  return "/published-media/" + name;
}
function render(
  note: { file: string; markdown: string },
  localFiles: string[],
) {
  const edits: { start: number; end: number; value: string }[] = [];
  const tree = unified().use(remarkParse).use(remarkGfm).parse(note.markdown);
  visit(tree, (node) => {
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;
    if (start === undefined || end === undefined) return;
    const source = note.markdown.slice(start, end);
    if (node.type === "image" && !/^(https?:\/\/|\/)/i.test(node.url)) {
      edits.push({
        start,
        end,
        value:
          "![" +
          (node.alt ?? "").replace(/[\[\]\\]/g, "\\$&") +
          "](" +
          imageUrl(note.file, decodeURIComponent(node.url), localFiles) +
          ")",
      });
    }
    if (node.type !== "text") return;
    for (const match of source.matchAll(
      /(?<!\\)(!?)\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
    )) {
      const [, embed, target, alias] = match;
      const label = (alias ?? target).replace(/[\[\]\\]/g, "\\$&");
      const file = resolveFile(
        note.file,
        target.replace(/\.md$/, "") + ".md",
        notes.map((n) => n.file),
      );
      const dest =
        notes.find((n) => n.file === file) ??
        notes.find((n) => n.title === target);
      const value = embed
        ? "![" + label + "](" + imageUrl(note.file, target, localFiles) + ")"
        : dest
          ? "[" + label + "](/thoughts/" + dest.slug + ")"
          : label;
      edits.push({
        start: start + match.index,
        end: start + match.index + match[0].length,
        value,
      });
    }
  });
  let body = note.markdown;
  for (const edit of edits.reverse())
    body = body.slice(0, edit.start) + edit.value + body.slice(edit.end);
  return body;
}
for (const note of notes) {
  const body = render(note, files);
  articles.set(
    note.slug + ".md",
    "---\n" +
      stringify({
        title: note.title,
        date: note.date,
        published: true,
        ...(note.cover && {
          cover: imageUrl(note.file, note.cover, files),
          coverAlt: note.coverAlt,
        }),
      }) +
      "---\n" +
      body,
  );
}
function mirror(dir: string, items: Map<string, string> | Map<string, Buffer>) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, data] of items)
    fs.writeFileSync(path.join(dir, name), data);
  for (const name of fs.readdirSync(dir))
    if (name !== ".gitkeep" && !items.has(name))
      fs.unlinkSync(path.join(dir, name));
}
const profileDir =
  process.argv[4] ??
  (path.basename(root) === "05_Thoughts"
    ? path.join(root, "..", "Website")
    : undefined);
if (profileDir) {
  const profileFiles = walk(profileDir);
  const profile = readProfile(profileDir, (file, markdown) =>
    render({ file, markdown }, profileFiles),
  );
  const profilePath = path.join(output, "src/content/home.json");
  fs.mkdirSync(path.dirname(profilePath), { recursive: true });
  fs.writeFileSync(profilePath, JSON.stringify(profile, null, 2) + "\n");
}
mirror(path.join(output, "content/articles"), articles);
mirror(path.join(output, "public/published-media"), media);
