import assert from "node:assert/strict";
import test from "node:test";

// Run against a local Next.js server built and started with VERCEL=1.
// Loopback-only prevents test submissions reaching a production database.
const base = new URL(process.env.THE_TEST_BASE_URL ?? "http://127.0.0.1:3000");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname));

const request = (path, options) => fetch(new URL(path, base), options);

test("calendar has only its own offers and filters return links by month and task", async () => {
  const path = "/home-maintenance-calendar";
  const tags = {
    B01H1R0K68: "thecalmeter-20", B000JOK11K: "thecalleak-20", B06XTP3XD2: "thecaldryer-20",
    B000095RC8: "thecalfridge-20", B00002NCJI: "thecalfilm-20",
  };
  assert.equal(new Set(Object.values(tags)).size, 5);
  const page = async query => {
    const response = await request(path + query);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /rel="canonical" href="https:\/\/www\.trustedhomeessentials\.com\/home-maintenance-calendar"/);
    assert.doesNotMatch(html, /webcal:|subscri(?:be|ption)/i);
    const links = [...html.matchAll(/<a\b[^>]*href="https:\/\/www\.amazon\.com\/dp\/([A-Z0-9]{10})\/ref=nosim\?tag=([^"]+)"[^>]*>/g)];
    assert.ok(links.length);
    for (const [anchor, asin, tag] of links) {
      assert.equal(tag, tags[asin]);
      assert.ok(anchor.includes('data-amazon-asin="' + asin + '"'));
      assert.ok(anchor.includes('data-affiliate-tag="' + tag + '"'));
      assert.ok(anchor.includes("sponsored nofollow noopener"));
    }
    const disclosure = html.indexOf("As an Amazon Associate I earn");
    assert.ok(disclosure >= 0 && disclosure < html.indexOf(links[0][0]));
    return links.map(link => link[1]);
  };
  assert.deepEqual(await page(""), Object.keys(tags));
  assert.deepEqual(await page("?month=february&tools=alarm.film.alarm.invalid"), ["B000JOK11K"]);
  assert.deepEqual(await page("?month=year&tools=humidity.temperature"), ["B01H1R0K68", "B000095RC8"]);
  assert.deepEqual(await page("?month=year&tools=humidity.alarm.dryer.temperature.film"), Object.keys(tags));
  assert.deepEqual(await page("?month=june&tools=dryer&tag=other"), ["B06XTP3XD2"]);
  const api = await request("/api/guide-products/calendar");
  assert.equal(api.status, 200);
  assert.deepEqual(await api.json(), {});
  assert.equal((await request("/api/guide-products/calendar?tag=another")).status, 404);
  const sitemap = await (await request("/sitemap.xml")).text();
  assert.equal((sitemap.match(/home-maintenance-calendar<\/loc>/g) ?? []).length, 1);
});
