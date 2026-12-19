import assert from "node:assert/strict";
import test from "node:test";
import { createCatalog, selectOffers } from "../app/lib/creators-catalog.ts";
import { calendarProducts, guideProducts } from "../app/lib/guide-products.ts";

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

test("calendar links retain the exact Amazon URL for their own tag even without a usable image", () => {
  for (const group of Object.values(calendarProducts)) {
    const id = group.models.product;
    const { detailPageURL } = item(id, group.tag);
    for (const images of [undefined, { primary: { large: { url: "https://other.invalid/photo" } } }]) {
      assert.deepEqual(selectOffers(group, [{ asin: id, detailPageURL, images }]), {
        [id]: { href: detailPageURL },
      });
      assert.deepEqual(selectOffers(group, [{ asin: id, detailPageURL: detailPageURL + "&tag=wrong", images }]), {});
      assert.deepEqual(selectOffers(group, [{ ...item(id, "themonthly-20"), images }]), {});
      for (const other of Object.values(calendarProducts)) {
        if (group === other) continue;
        assert.deepEqual(selectOffers(group, [{ ...item(id, other.tag), images }]), {});
        assert.deepEqual(selectOffers(group, [{ ...item(other.models.product, group.tag), images }]), {});
      }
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
    groupTimeoutMs: overrides.groupTimeoutMs,
    warn: (...args) => warnings.push(args),
  });
  return { get, calls, delays, warnings, advance: ms => { time += ms; } };
}

test("calendar batches preserve each tagged product URL and share the queue and cache", async () => {
  const { get, calls, delays } = fixture();
  const groups = Object.values(calendarProducts);
  const [result, concurrent] = await Promise.all([get(groups), get(groups)]);
  assert.deepEqual(result, concurrent);
  assert.equal(Object.keys(result.offers).length, 5);
  assert.equal(calls.length, 6);
  assert.deepEqual(delays, [1100, 1100, 1100, 1100]);
  for (const [i, { tag, models: { product } }] of groups.entries()) {
    assert.equal(calls[i + 1].body.partnerTag, tag);
    assert.deepEqual(calls[i + 1].body.itemIds, [product]);
    assert.equal(result.offers[product].href, item(product, tag).detailPageURL);
    assert.equal(result.offers[product].image, item(product, tag).images.primary.large.url);
  }
  assert.deepEqual(await get(groups), result);
  assert.equal(calls.length, 6);
});

test("a cold calendar can share the rate limit with another guide between tags", async () => {
  const { get, calls } = fixture();
  const groups = Object.values(calendarProducts);
  await Promise.all([get(groups), get(cordless)]);
  assert.deepEqual(calls.slice(1).map(c => c.body.partnerTag),
    [groups[0].tag, cordless.tag, ...groups.slice(1).map(g => g.tag)]);
  for (let i = 2; i < calls.length; i++) assert.ok(calls[i].time - calls[i - 1].time >= 1100);
});

test("a slow tag returns earlier calendar photos without queuing every remaining tag", async () => {
  const groups = Object.values(calendarProducts);
  const { get, calls } = fixture({
    groupTimeoutMs: 30,
    respond: ({ itemIds, partnerTag }) => partnerTag === groups[1].tag
      ? new Promise(() => {})
      : Response.json({ itemsResult: { items: [item(itemIds[0], partnerTag)] } }),
  });
  const result = await get(groups);
  assert.deepEqual(Object.keys(result.offers), [groups[0].models.product]);
  assert.equal(calls.length, 3);
  assert.ok(result.expires <= 62_000);
});

test("a wrong calendar photo tag cannot change attribution or hide other products", async () => {
  const { alarm, humidity } = calendarProducts;
  const { get } = fixture({ respond: ({ itemIds, partnerTag }) => Response.json({
    itemsResult: { items: [item(itemIds[0], partnerTag === alarm.tag ? humidity.tag : partnerTag)] },
  }) });
  const result = await get(Object.values(calendarProducts));
  assert.equal(result.offers[alarm.models.product], undefined);
  assert.equal(Object.keys(result.offers).length, 4);
  assert.equal(result.expires, (await get(alarm)).expires);
});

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
