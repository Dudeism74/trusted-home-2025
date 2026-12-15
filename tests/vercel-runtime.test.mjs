import assert from "node:assert/strict";
import test from "node:test";

// Run against a local Next.js server built and started with VERCEL=1.
// Loopback-only prevents test submissions reaching a production database.
const base = new URL(process.env.THE_TEST_BASE_URL ?? "http://127.0.0.1:3000");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname));

const request = (path, options) => fetch(new URL(path, base), options);

test("Vercel pages offer direct contact without unsupported forms", async () => {
  for (const path of ["/", "/guides/solo-stove-pi-prime"]) {
    const response = await request(path);
    const html = await response.text();
    assert.equal(response.status, 200, path);
    assert.match(html, /Newsletter signup is paused/);
    assert.match(html, /mailto:trustedessentialsgpt@gmail\.com/);
    assert.doesNotMatch(html, /name="(?:email|body|website)"/);
  }
});

test("unsupported Vercel submissions and reads return a truthful unavailable status", async () => {
  for (const [path, method] of [
    ["/api/newsletter", "POST"],
    ["/api/comments/solo-stove-pi-prime", "POST"],
    ["/api/comments/solo-stove-pi-prime", "GET"],
  ]) {
    const response = await request(path, { method });
    assert.equal(response.status, 503, `${method} ${path}`);
    const result = await response.json();
    assert.match(result.error, /paused/);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
});

test("Vercel rejects a spoofed Sites identity header for moderation", async () => {
  const response = await request("/api/admin/comments/1", {
    method: "POST",
    headers: { "oai-authenticated-user-email": "jarlof1974@yahoo.com" },
  });
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { error: "Not authorized." });
});

test("guide offers retain tagged fallback links without API credentials", async () => {
  for (const [path, guide, tag, expected] of [
    ["/guides/sleep-earbuds-snoring", "earbuds", "thesleepguide0b-20", ["B0FYFRW3BX"]],
    ["/home-maintenance-checklist", "checklist", "themonthly-20", ["B01H1R0K68", "B000095RC8", "B000JOK11K", "B06XTP3XD2"]],
    ["/essential-cordless-power-tools-diyers", "cordless", "thecordless-20", ["B00ET5VMTU", "B00IJ0ALYS"]],
    ["/guides/best-vacuum-for-long-hair", "vacuums", "thelonghair-20", ["B089TQGC8T", "B09FJF627G", "B075PL2GDD"]],
  ]) {
    const html = await (await request(path)).text();
    assert.match(html, /data-product-comparison/);
    const links = [...html.matchAll(/<a\b[^>]*href="https:\/\/www\.amazon\.com\/dp\/([A-Z0-9]{10})\/ref=nosim\?tag=([^"]+)"[^>]*>/g)];
    assert.deepEqual(links.map(l => l[1]), expected);
    assert.ok(links.every(l => l[2] === tag && l[0].includes("sponsored nofollow noopener")));
    const api = await request("/api/guide-products/" + guide);
    assert.equal(api.status, 200);
    assert.match(api.headers.get("cache-control"), /no-store/);
    assert.deepEqual(await api.json(), {});
  }
  for (const key of ["unknown", "constructor", "earbuds?tag=other", "cordless?asin=other", "vacuums?tag=other"]) {
    assert.equal((await request("/api/guide-products/" + key)).status, 404);
  }
});

test("contact is indexable and included once in the sitemap", async () => {
  const response = await request("/contact");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /rel="canonical" href="https:\/\/www\.trustedhomeessentials\.com\/contact"/);
  const sitemap = await (await request("/sitemap.xml")).text();
  assert.equal((sitemap.match(/<loc>https:\/\/www\.trustedhomeessentials\.com\/contact<\/loc>/g) ?? []).length, 1);
});
