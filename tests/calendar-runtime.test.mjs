import assert from "node:assert/strict";
import test from "node:test";

// Run against a local Next.js server built and started with VERCEL=1.
// Loopback-only prevents test submissions reaching a production database.
const base = new URL(process.env.THE_TEST_BASE_URL ?? "http://127.0.0.1:3000");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname));

const request = (path, options) => fetch(new URL(path, base), options);

test("calendar has only its own offers and filters return links by month and task", async () => {
  const path = "/home-maintenance-calendar";
  const page = async query => {
    const response = await request(path + query);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /rel="canonical" href="https:\/\/www\.trustedhomeessentials\.com\/home-maintenance-calendar"/);
    assert.doesNotMatch(html, /webcal:|subscri(?:be|ption)/i);
    const links = [...html.matchAll(/<a\b[^>]*href="https:\/\/www\.amazon\.com\/dp\/([A-Z0-9]{10})\/ref=nosim\?tag=([^"]+)"[^>]*>/g)];
    assert.ok(links.length && links.every(link => link[2] === "thecalendar-20" && link[0].includes("sponsored nofollow noopener")));
    assert.ok(html.indexOf("As an Amazon Associate I earn") < html.indexOf(links[0][0]));
    return links.map(link => link[1]);
  };
  assert.deepEqual(await page(""), ["B01H1R0K68", "B000JOK11K", "B06XTP3XD2", "B000095RC8", "B00002NCJI"]);
  assert.deepEqual(await page("?month=february&tools=alarm.film.alarm.invalid"), ["B000JOK11K"]);
  assert.deepEqual(await page("?month=year&tools=humidity.temperature"), ["B01H1R0K68", "B000095RC8"]);
  assert.equal((await request("/api/guide-products/calendar?tag=another")).status, 404);
  const sitemap = await (await request("/sitemap.xml")).text();
  assert.equal((sitemap.match(/home-maintenance-calendar<\/loc>/g) ?? []).length, 1);
});
