import test from "node:test";
import assert from "node:assert/strict";

const base = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3000";
test("home serves the real content and all listed articles are reachable", async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.doesNotMatch(html, /class="artwork"/);
  assert.match(html, /id="thoughts"/);
  assert.doesNotMatch(html, /class="(?:bio-panel|principles)"/);
  assert.doesNotMatch(html, /href="\/manifesto"/);
  const about = await fetch(base + "/about");
  assert.equal(about.status, 200);
  const aboutHtml = await about.text();
  assert.match(aboutHtml, /class="bio-panel"/);
  assert.doesNotMatch(aboutHtml, /href="\/manifesto"/);
  const links = [
    ...new Set(
      [...html.matchAll(/href="(\/thoughts\/[^"#?]+)"/g)].map((m) => m[1]),
    ),
  ];
  assert.ok(links.length > 0);
  for (let i = 0; i < links.length; i += 4) {
    const responses = await Promise.all(
      links.slice(i, i + 4).map((link) => fetch(base + link)),
    );
    for (const page of responses) {
      assert.equal(page.status, 200);
      const article = await page.text();
      assert.ok(article.includes("<main"));
      assert.doesNotMatch(article, /class="site-header"/);
      assert.match(article, /class="back-link" href="\/#thoughts"/);
    }
  }
});
test("the profile is the only home image and every article uses the same list", async () => {
  const html = await (await fetch(base)).text();
  const images = html.match(/<img\b[^>]*>/g) ?? [];
  assert.equal(images.length, 1);
  assert.match(decodeURIComponent(images[0]), /\/images\/profile\.png/);
  assert.ok(html.indexOf(images[0]) < html.indexOf('id="thoughts"'));
  const list = html.match(/<ul class="article-list">[\s\S]*?<\/ul>/)?.[0];
  assert.ok(list);
  assert.doesNotMatch(html, /class="featured-article"/);
  const dates = [...list.matchAll(/<time dateTime="([^"]+)"/gi)].map(
    (m) => m[1],
  );
  assert.ok(dates.length > 0);
  assert.deepEqual(dates, dates.toSorted().reverse());
});

test("old manifesto links lead to the home page", async () => {
  const response = await fetch(base + "/manifesto", { redirect: "manual" });
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("location"), "/");
});
test("unknown and unpublished paths return 404", async () => {
  assert.equal(
    (await fetch(base + "/thoughts/unpublished-example")).status,
    404,
  );
});
test("published artwork is accessible and unknown seed images return 404", async () => {
  const html = await (await fetch(base + "/about")).text();
  const artwork = html.match(/<figure class="artwork"[^>]*>[\s\S]*?<\/figure>/);
  assert.ok(artwork);
  assert.match(
    artwork[0].replaceAll("<!-- -->", ""),
    /<figcaption>Caspar David Friedrich, <cite>Monk by the Sea<\/cite>, 1808–1810<\/figcaption>/,
  );
  assert.ok(artwork.index < html.indexOf('id="intro"'));
  const media = artwork[0].match(
    /\/published-media\/[a-f0-9]{64}\.(?:jpe?g|png|webp|gif|avif)/,
  )?.[0];
  assert.ok(media);
  const response = await fetch(base + media);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^image\//);
  assert.ok((await response.arrayBuffer()).byteLength > 0);
  assert.equal((await fetch(base + "/media/" + "a".repeat(64))).status, 404);
});
test("sitemap contains the expected site and article URLs", async () => {
  const response = await fetch(base + "/sitemap.xml");
  assert.equal(response.status, 200);
  const text = await response.text();
  const home = await (await fetch(base)).text();
  const count = new Set(
    [...home.matchAll(/href="(\/thoughts\/[^"]+)"/g)].map((m) => m[1]),
  ).size;
  assert.doesNotMatch(text, /\/manifesto/);
  assert.equal((text.match(/<loc>/g) ?? []).length, 2 + count);
});
