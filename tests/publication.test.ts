import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

test("only explicitly published notes and their used images survive each export", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "publication-"));
  const vault = path.join(dir, "vault");
  mkdirSync(vault);
  const attachmentDir = path.join(dir, "shared");
  mkdirSync(attachmentDir);
  const publish = () =>
    execFileSync(
      process.execPath,
      ["--import", "tsx", "scripts/publish.ts", vault, dir],
      { env: { ...process.env, OBSIDIAN_ATTACHMENT_DIR: attachmentDir } },
    );
  try {
    for (const [name, value] of [
      ["public", "true"],
      ["draft", "false"],
      ["string", '"true"'],
      ["unset", null],
    ]) {
      writeFileSync(
        path.join(vault, name + ".md"),
        (value
          ? "---\npublished: " +
            value +
            (name === "public"
              ? "\ncover: cover.jpg\ncoverAlt: A jacket"
              : "") +
            "\n---\n"
          : "") + "[[public|alias]] [[draft]] ![[used.png]]",
      );
    }
    for (const name of ["used.png", "cover.jpg", "unused.png"])
      writeFileSync(path.join(attachmentDir, name), name);
    publish();
    const articles = path.join(dir, "content/articles");
    const images = path.join(dir, "public/published-media");
    assert.deepEqual(readdirSync(articles), ["public.md"]);
    const exported = readFileSync(path.join(articles, "public.md"), "utf8");
    assert.match(
      exported,
      /\[alias\]\(\/thoughts\/public\) draft !\[used.png\]\(\/published-media\//,
    );
    const coverName = /^cover: \/published-media\/([a-f0-9]{64}\.jpg)$/m.exec(
      exported,
    )?.[1];
    assert.ok(coverName);
    assert.match(exported, /^coverAlt: A jacket$/m);
    assert.equal(
      readFileSync(path.join(images, coverName), "utf8"),
      "cover.jpg",
    );
    assert.equal(readdirSync(images).length, 2);
    writeFileSync(path.join(vault, "public.md"), "ordinary note");
    publish();
    assert.deepEqual(readdirSync(articles), []);
    assert.deepEqual(readdirSync(images), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
