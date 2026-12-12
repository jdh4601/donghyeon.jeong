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
  for (const [path, panel] of [
    ["/about", "bio-panel"],
    ["/manifesto", "principles"],
  ]) {
    const page = await fetch(base + path);
    assert.equal(page.status, 200);
    assert.ok((await page.text()).includes(`class="${panel}"`));
  }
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
test("home features the latest article and uses its own cover", async () => {
  const html = await (await fetch(base)).text();
  const featured = html.match(
    /<a\b[^>]*class="featured-article"[^>]*>[\s\S]*?<\/a>/,
  )?.[0];
  assert.ok(featured);
  const link = featured.match(/href="(\/thoughts\/[^"]+)"/)?.[1];
  const title = featured.match(
    /<h2 id="featured-article-title">([^<]+)<\/h2>/,
  )?.[1];
  assert.ok(link);
  assert.ok(title);
  const latestDate = featured.match(/<time dateTime="([^"]+)"/i)?.[1];
  const remaining = html.match(/<ul class="article-list">[\s\S]*?<\/ul>/)?.[0];
  assert.ok(remaining);
  assert.ok(!remaining.includes(`href="${link}"`));
  for (const [, date] of remaining.matchAll(/<time dateTime="([^"]+)"/gi)) {
    assert.ok(latestDate && date <= latestDate);
  }
  const article = await (await fetch(base + link)).text();
  assert.ok(article.includes(`<h1>${title}</h1>`));
  const cover = article.match(/<img class="article-cover" src="([^"]+)"/)?.[1];
  const thumbnail = featured.match(/<img\b[^>]* src="([^"]+)"/)?.[1];
  if (cover) {
    assert.ok(thumbnail);
    const image = new URL(thumbnail.replaceAll("&amp;", "&"), base);
    assert.equal(image.searchParams.get("url") ?? image.pathname, cover);
    const response = await fetch(image);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^image\//);
  } else {
    assert.equal(thumbnail, undefined);
  }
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
  assert.equal((text.match(/<loc>/g) ?? []).length, 3 + count);
});
