// Keeps titles, sitemap and AI summary in step with the page registry.
// Run: node --test src/lib/seo-consistency.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const registry = read("src/lib/site-pages.ts");
const live = /export const ONLINE_BOOKING_LIVE = true;/.test(read("src/lib/booking/launch.ts"));
const indexable = (body) => !/\bindex:/.test(body) || (live && /\bindex: live\b/.test(body));
const entries = [...registry.matchAll(/\{\s*\n\s*path: "([^"]+)",([\s\S]*?)\n  \},/g)].map(([, path, body]) => ({ path, body, indexable: indexable(body) }));
const titles = entries.map((e) => /title: "([^"]+)"/.exec(e.body)?.[1]);

test("every public route uses the shared head", () => {
  for (const { path } of entries) {
    const file = path === "/" ? "index" : path.slice(1);
    const route = read(`src/routes/${file}.tsx`);
    assert.match(route, new RegExp(`pageHead\\("${path.replace(/[/-]/g, "\\$&")}"[,)]`), path);
  }
});

test("titles are unique and not too long", () => {
  assert.equal(new Set(titles).size, titles.length);
  for (const t of titles) assert.ok(t.length <= 70, t);
});

test("gift card page carries its FAQ and price range for search engines", () => {
  const route = read("src/routes/carte-cadeau-surf-pays-basque.tsx");
  assert.match(route, /faqJsonLd\(GIFT_FAQ\)/);
  assert.match(route, /giftCardJsonLd\(/);
  assert.match(read("public/llms.txt"), /idée cadeau/i);
});

test("sitemap lists exactly the indexable pages", () => {
  const sitemap = read("public/sitemap.xml");
  const locs = [...sitemap.matchAll(/<loc>https:\/\/photosurfpaysbasque\.fr([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
  const expected = entries.filter((e) => e.indexable).map((e) => e.path);
  assert.deepEqual([...locs].sort(), [...expected].sort());
});

test("private pages are not crawled", () => {
  const robots = read("public/robots.txt");
  for (const p of ["/admin", "/api/", "/reservation-confirmee", "/carte-cadeau-confirmee"]) assert.ok(robots.includes(`Disallow: ${p}`), p);
});

test("no page overrides its title on the client any more", () => {
  for (const f of readdirSync(new URL("src/pages/", root))) {
    assert.ok(!read(`src/pages/${f}`).includes("setSeo("), f);
  }
});

test("one spelling of the brand", () => {
  const files = ["src/lib/site-pages.ts", "public/llms.txt", ...readdirSync(new URL("src/pages/", root)).map((f) => `src/pages/${f}`)];
  for (const f of files) assert.ok(!/PhotoSurf Pays Basque(?!")/.test(read(f).replace(/alternateName: \[[^\]]*\]/g, "")), f);
});
