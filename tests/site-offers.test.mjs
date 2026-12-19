import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { calendarProducts, guideProducts } from "../app/lib/guide-products.ts";
import { products } from "../app/lib/products.ts";
import { resources } from "../app/lib/resources.ts";
import { additionalResources } from "../app/lib/additional-resources.ts";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

function check(guide, asin, tag, href) {
  const selection = guideProducts[guide];
  assert.ok(selection, guide);
  assert.ok(Object.values(selection.models).includes(asin), asin);
  assert.equal(selection.tag, tag);
  const link = new URL(href);
  assert.equal(link.origin, "https://www.amazon.com");
  assert.equal(link.pathname.split("/")[2], asin);
  assert.deepEqual(link.searchParams.getAll("tag"), [tag]);
}

test("product guides and repair recommendations match the catalog, including Creator Connections", () => {
  for (const p of products) {
    check(p.guide, p.amazonAsin, p.affiliateTag, p.amazonUrl);
    if (p.campaignId) assert.equal(new URL(p.amazonUrl).searchParams.get("linkId"), p.linkId);
  }
  const seen = [];
  for (const r of [...resources, ...additionalResources]) {
    for (const section of [...r.steps, ...r.sections]) {
      const p = section.affiliateRecommendation;
      if (!p) continue;
      check(p.guide, p.amazonAsin, p.affiliateTag, p.href);
      seen.push(p.guide);
    }
  }
  assert.deepEqual(seen.sort(), ["bathroom", "dryer", "fridge", "windows"]);
  assert.notEqual(guideProducts.home.tag, guideProducts.pm20.tag);
  assert.equal(guideProducts.home.models.pm20, guideProducts.pm20.models.product);
});

test("every catalog group fits one request and uses its own tracking tag", () => {
  const groups = [...Object.values(guideProducts), ...Object.values(calendarProducts)];
  assert.equal(new Set(groups.map(g => g.tag)).size, groups.length);
  for (const group of groups) {
    const ids = Object.values(group.models);
    assert.ok(ids.length > 0 && ids.length <= 10);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[A-Z0-9]{10}$/);
  }
});

test("only the five individual calendar selections can use links without photos", () => {
  const groups = Object.values(calendarProducts);
  assert.equal(groups.length, 5);
  assert.equal(new Set(groups.map(g => g.models.product)).size, 5);
  for (const group of groups) {
    assert.deepEqual(Object.keys(group.models), ["product"]);
    assert.equal(group.allowLinkWithoutPhoto, true);
  }
  for (const group of Object.values(guideProducts)) assert.ok(!group.allowLinkWithoutPhoto);
});

for (const [guide, dir] of [["workbench", "workbench-tools"], ["cameras", "guides/outdoor-security-cameras-without-subscription"]]) {
  const html = read("app/" + dir + "/guide.html");
  const { models, tag } = guideProducts[guide];
  async function simulate(scenario) {
    assert.ok(html.includes('src="/the-offers.js" data-guide="' + guide + '"'));
    const links = [...html.matchAll(/<a [^>]*data-amazon-asin="[^"]+"[^>]*>/g)].map(([s]) => {
      const attr = name => s.match(new RegExp(name + '="([^"]+)"'))[1];
      const asin = attr("data-amazon-asin");
      const href = attr("href");
      check(guide, asin, attr("data-affiliate-tag"), href);
      return {
        href, original: href, classList: { add() {} },
        dataset: { amazonAsin: asin, affiliateTag: tag, linkId: attr("data-link-id") },
        prepend(photo) { this.photo = photo; },
      };
    });
    assert.deepEqual(new Set(links.map(a => a.dataset.amazonAsin)), new Set(Object.values(models)));
    const offers = {};
    for (const id of Object.values(models)) offers[id] = {
      href: "https://www.amazon.com/dp/" + id + "?tag=" + tag + "&linkCode=ogi",
      image: "https://m.media-amazon.com/images/I/" + id + ".jpg",
    };
    if (scenario === "partial") {
      const [a,b,c] = Object.keys(offers);
      offers[a].href = offers[b].href;
      offers[b].image = "https://bad.example/image";
      offers[c].href += "&tag=wrong";
    }
    const calls = [];
    vm.runInNewContext(read("public/the-offers.js"), {
      document: { currentScript: { dataset: { guide } }, querySelectorAll: () => links },
      Image: class { dataset = {}; set src(value) { if (scenario !== "broken") this.onload(); } },
      URL, AbortSignal,
      fetch: async url => { calls.push(url); return { ok: scenario !== "offline", json: async () => offers }; },
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(calls, ["/api/guide-products/" + guide]);
    return links;
  }
  test(guide + " updates all placements using one batch and one photo per model", async () => {
    const links = await simulate("success");
    assert.equal(links.length, 9);
    assert.equal(links.filter(a => a.photo).length, Object.keys(models).length);
    for (const a of links) {
      assert.ok(a.href.endsWith("linkCode=ogi"));
      if (a.photo) assert.equal(a.photo.dataset.amazonPhoto, "true");
    }
  });
  test(guide + " keeps the original links when a request, validation or image fails", async () => {
    for (const a of await simulate("offline")) assert.equal(a.href, a.original);
    const rejected = Object.values(models).slice(0,3);
    for (const a of await simulate("partial")) {
      assert.equal(a.href === a.original, rejected.includes(a.dataset.amazonAsin));
    }
    for (const a of await simulate("broken")) {
      if (guide === "workbench" || a.dataset.linkId === "camera-model-aosu") assert.equal(a.href, a.original);
      assert.ok(!a.photo);
    }
  });
}
