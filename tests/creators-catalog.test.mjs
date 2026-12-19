import assert from "node:assert/strict";
import test from "node:test";
import { createCatalog, selectOffers } from "../app/lib/creators-catalog.ts";
import { guideProducts } from "../app/lib/guide-products.ts";

import {
  homeMaintenanceProductRecommendations as products,
  HOME_MAINTENANCE_AFFILIATE_TAG as checklistTag,
  monthlyMaintenancePlans,
} from "../app/lib/home-maintenance-checklist.ts";

test("checklist offers agree with every editorial model, fallback URL and tracking ID", async () => {
  const { checklist } = guideProducts;
  assert.equal(checklist.tag, checklistTag);
  const tools = monthlyMaintenancePlans.flatMap(m => m.tasks.map(t => t.tool)).filter(Boolean);
  assert.deepEqual(tools.sort(), products.map(p => p.tool).sort());
  assert.deepEqual(Object.values(checklist.models), products.map(p => p.amazonAsin));
  const { offers } = await fixture().get(checklist);
  for (const { amazonAsin: id, amazonUrl } of products) {
    assert.equal(amazonUrl, "https://www.amazon.com/dp/" + id + "/ref=nosim?tag=" + checklistTag);
    assert.equal(offers[id].href, item(id, checklistTag).detailPageURL);
  }
});

test("calendar requests all five exact models and keeps the complete Amazon URLs with the calendar tag", async () => {
  const { calendar } = guideProducts;
  const { get, calls } = fixture();
  const { offers } = await get(calendar);
  const ids = Object.values(calendar.models);
  assert.equal(ids.length, 5);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].body.partnerTag, "thecalendar-20");
  assert.deepEqual(calls[1].body.itemIds, ids);
  assert.equal(Object.keys(offers).length, ids.length);
  for (const id of ids) {
    assert.equal(offers[id].href, item(id, calendar.tag).detailPageURL);
    assert.deepEqual(selectOffers(calendar, [item(id, "themonthly-20")]), {});
    const { detailPageURL } = item(id, calendar.tag);
    for (const images of [undefined, { primary: { large: { url: "https://other.invalid/photo" } } }]) {
      assert.deepEqual(selectOffers(calendar, [{ asin: id, detailPageURL, images }]), {
        [id]: { href: detailPageURL },
      });
      assert.deepEqual(selectOffers(calendar, [{ asin: id, detailPageURL: detailPageURL + "&tag=wrong", images }]), {});
    }
  }
});

test("earbuds fetch only the selected Sleep A30 Special and reject substitutions", async () => {
  const { earbuds } = guideProducts;
  const { get, calls } = fixture();
  const { offers } = await get(earbuds);
  assert.equal(calls[1].body.partnerTag, "thesleepguide0b-20");
  assert.deepEqual(calls[1].body.itemIds, ["B0FYFRW3BX"]);
  assert.equal(offers.B0FYFRW3BX.href, item("B0FYFRW3BX", earbuds.tag).detailPageURL);
  assert.deepEqual(selectOffers(earbuds, [
    item("B0FYFRW3BX", "themonthly-20"), item("B0FYFV2HLM", earbuds.tag),
  ]), {});
});

const { cordless, vacuums } = guideProducts;
const tokenPath = "https://api.amazon.com/auth/o2/token";
process.env.AMAZON_CREATORS_CREDENTIAL_ID = "unit-test-client";
process.env.AMAZON_CREATORS_CREDENTIAL_SECRET = "unit-test-secret";

function item(asin, tag) {
  return {
    asin,
    detailPageURL: "https://www.amazon.com/dp/" + asin + "?tag=" + tag + "&linkCode=ogi&th=1",
    images: { primary: { large: { url: "https://m.media-amazon.com/images/I/" + asin + ".jpg" } } },
  };
}

function fixture(overrides = {}) {
  const calls = [], delays = [], warnings = [];
  let time = 0;
  const request = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, time, body });
    assert.equal(init.cache, "no-store");
    assert.equal(init.redirect, "error");
    if (url === tokenPath) {
      assert.equal(body.scope, "creatorsapi::default");
      assert.equal(body.grant_type, "client_credentials");
      return Response.json({ access_token: "unit-test-token", expires_in: 3600 });
    }
    assert.equal(url, "https://creatorsapi.amazon/catalog/v1/getItems");
    assert.equal(init.headers.Authorization, "Bearer unit-test-token");
    assert.equal(init.headers["x-marketplace"], "www.amazon.com");
    assert.deepEqual(body.resources.slice(0, 2), ["images.primary.large", "images.primary.medium"]);
    if (overrides.respond) return overrides.respond(body);
    return Response.json({ itemsResult: {
      items: body.itemIds.map(id => item(id, body.partnerTag)).reverse(),
    } });
  };
  const get = createCatalog({
    request, clock: () => time, pause: async ms => { delays.push(ms); time += ms; },
    warn: (...args) => warnings.push(args),
  });
  return { get, calls, delays, warnings, advance: ms => { time += ms; } };
}

test("both article batches share a token, preserve partner URLs and return only photo links", async () => {
  const { get, calls, delays } = fixture();
  const [a, b, c] = await Promise.all([get(cordless), get(vacuums), get(cordless)]);
  assert.equal(calls.length, 3);
  assert.equal(calls[1].body.partnerTag, "thecordless-20");
  assert.deepEqual(calls[1].body.itemIds, ["B00ET5VMTU", "B00IJ0ALYS"]);
  assert.equal(calls[2].body.partnerTag, "thelonghair-20");
  assert.deepEqual(calls[2].body.itemIds, ["B089TQGC8T", "B09FJF627G", "B075PL2GDD"]);
  assert.ok(delays[0] >= 1000);
  assert.equal(Object.keys(a.offers).length, 2);
  assert.equal(Object.keys(b.offers).length, 3);
  assert.equal(a.offers.B00ET5VMTU.href, item("B00ET5VMTU", cordless.tag).detailPageURL);
  assert.deepEqual(a, c);
  assert.doesNotMatch(JSON.stringify([a, b]), /unit-test|access_token|price|amount/);
});

test("mismatched ASIN, tag, protocol or host cannot replace a reviewed item", () => {
  const valid = item(cordless.models.drill, cordless.tag);
  const wrong = item(cordless.models.combo, cordless.tag);
  for (const record of [
    null, {}, { ...wrong, images: null }, item(vacuums.models.zing, cordless.tag),
    item(wrong.asin, vacuums.tag), { ...wrong, detailPageURL: valid.detailPageURL },
    { ...wrong, detailPageURL: wrong.detailPageURL + "&tag=other" },
    { ...wrong, detailPageURL: wrong.detailPageURL.replace("https:", "http:") },
    { ...wrong, detailPageURL: wrong.detailPageURL.replace("amazon.com", "amazon.com.invalid") },
    { ...wrong, images: { primary: { large: { url: "https://other.invalid/images/I/x" } } } },
  ]) {
    assert.deepEqual(Object.keys(selectOffers(cordless, [record, valid])), [valid.asin]);
  }
});

test("cached responses expire and a failed refresh never serves stale content", async () => {
  const overrides = {};
  const { get, calls, advance } = fixture(overrides);
  const first = await get(cordless);
  assert.ok(first.expires <= 24 * 3600_000);
  advance(first.expires - 1);
  assert.deepEqual(await get(cordless), first);
  assert.equal(calls.length, 2);
  advance(2);
  overrides.respond = () => new Response(null, { status: 503 });
  assert.deepEqual((await get(cordless)).offers, {});
  assert.equal(calls.filter(c => c.url === tokenPath).length, 2);
});

test("throttling cools down both guides and doubles the delay on repeated 429s", async () => {
  const { get, calls, advance } = fixture({ respond: () => new Response(null, { status: 429 }) });
  assert.deepEqual((await get(cordless)).offers, {});
  assert.deepEqual((await get(vacuums)).offers, {});
  assert.equal(calls.length, 2);
  advance(60_001);
  await get(vacuums);
  advance(60_001);
  await get(cordless);
  assert.equal(calls.length, 3);
  advance(60_001);
  await get(cordless);
  assert.equal(calls.length, 4);
});

test("a partial batch still displays the matching model", async () => {
  const { get } = fixture({ respond: () => Response.json({ itemsResult: {
    items: [item(vacuums.models.zing, vacuums.tag)],
  } }) });
  const entry = await get(vacuums);
  assert.deepEqual(Object.keys(entry.offers), [vacuums.models.zing]);
  assert.ok(entry.expires <= 600_000);
});

test("one missing workbench photo is recovered without replacing eight valid links", async () => {
  const { workbench } = guideProducts;
  const { tape } = workbench.models;
  const { get, calls, delays } = fixture({ respond: ({ itemIds, partnerTag }) => {
    const rows = itemIds.filter(id => id !== tape).map(id => item(id, partnerTag));
    if (itemIds.length === 1) {
      const record = item(tape, partnerTag);
      record.images.primary = { medium: record.images.primary.large };
      rows.push(record);
    }
    return Response.json({ itemsResult: { items: rows } });
  } });
  const result = await get(workbench);
  assert.equal(Object.keys(result.offers).length, 9);
  assert.equal(calls.length, 3);
  assert.deepEqual(calls[2].body.itemIds, [tape]);
  assert.deepEqual(calls[2].body.resources.slice(2), ["images.primary.small", "images.variants.large"]);
  assert.equal(calls[2].body.partnerTag, workbench.tag);
  assert.ok(delays[0] >= 1000);
  assert.equal(result.offers[tape].href, item(tape, workbench.tag).detailPageURL);
});

test("a named Amazon product path still has to match the exact item and tag", () => {
  const { workbench } = guideProducts;
  const tape = item(workbench.models.tape, workbench.tag);
  tape.detailPageURL = tape.detailPageURL.replace("/dp/", "/Stanley-PowerLock-25/dp/");
  tape.images = { variants: [tape.images.primary] };
  assert.equal(selectOffers(workbench, [tape])[tape.asin].href, tape.detailPageURL);
  for (const path of ["/dp/OTHERASIN1/", "/bad/redirect/", "/gp/slredirect/"]) {
    const bad = { ...tape, detailPageURL: tape.detailPageURL.replace("/Stanley-PowerLock-25/", path) };
    assert.deepEqual(selectOffers(workbench, [bad]), {});
  }
});

test("a limited partial request keeps good items and respects the cooldown", async () => {
  const { get, calls } = fixture({ respond: ({ itemIds }) => itemIds.length > 1
    ? Response.json({ itemsResult: { items: [item(cordless.models.drill, cordless.tag)] } })
    : new Response(null, { status: 429 }) });
  const first = await get(cordless);
  assert.deepEqual(Object.keys(first.offers), [cordless.models.drill]);
  assert.deepEqual((await get(vacuums)).offers, {});
  assert.equal(calls.length, 3);
});

test("offline, non-JSON, denied and unconfigured requests safely fall back", async () => {
  for (const respond of [
    () => { throw Error("sensitive details"); },
    () => new Response("not JSON"), () => new Response(null, { status: 403 }),
  ]) {
    const { get, warnings } = fixture({ respond });
    assert.deepEqual((await get(vacuums)).offers, {});
    assert.doesNotMatch(JSON.stringify(warnings), /sensitive details|unit-test/);
  }
  const { get, calls } = fixture();
  delete process.env.AMAZON_CREATORS_CREDENTIAL_SECRET;
  assert.deepEqual((await get(cordless)).offers, {});
  assert.equal(calls.length, 0);
});
