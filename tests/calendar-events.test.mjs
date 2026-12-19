import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { calendarProducts } from "../app/lib/guide-products.ts";

const script = readFileSync(new URL("../public/the-analytics.js", import.meta.url), "utf8");
const base = "https://example.test/home-maintenance-calendar";
const defaults = {
  calendarProfile: "house-cold-1111111110010000",
  calendarOffers: "p11111",
  calendarState: "default",
};

// No browser requests. Feed visibility changes and DOM events to the shipped script.
function planner(path = base) {
  const handlers = new Map();
  const observers = [];
  class Element {}
  const window = {
    location: new URL(path),
    IntersectionObserver: class {
      constructor(callback) { this.deliver = callback; this.targets = []; observers.push(this); }
      observe(item) { this.targets.push(item); }
      disconnect() { this.disconnected = true; }
    },
  };
  const document = {
    createElement: () => ({ dataset: {} }),
    head: { appendChild() {} },
    addEventListener: (key, fn) => handlers.set(key, fn),
    removeEventListener: key => handlers.delete(key),
  };
  vm.runInNewContext(script, { window, document, Element, URL, URLSearchParams });
  const preview = new Element();
  const root = {
    dataset: { theTool: "home-maintenance-calendar", ...defaults },
    isConnected: true,
    querySelector: s => s === 'section[aria-labelledby="preview"]' ? preview : null,
    querySelectorAll: s => s === "#suggested-products article" ? cards : [],
    contains: el => el === preview || cards.includes(el),
  };
  const links = {};
  const cards = Object.entries(calendarProducts).map(([key, { tag, models: { product: amazonAsin } }]) => {
    const link = links[key] = {
      href: "https://www.amazon.com/dp/" + amazonAsin + "?tag=" + tag,
      dataset: { placementId: "calendar-planner-" + key, amazonAsin, affiliateTag: tag },
      closest: s => s === "[data-the-tool]" ? root : null,
    };
    return { querySelector: s => s === "a[data-placement-id]" ? link : null };
  });
  function fire(type, link, dataset = {}) {
    const target = Object.assign(new Element(), {
      dataset, closest: s => s === "a[href]" ? link : s === "[data-the-tool]" ? root : null,
      matches: () => true,
    });
    handlers.get(type)?.({ type, target });
  }
  function view(target, ratio = 1, observer = observers.at(-1)) {
    observer.deliver([{ target, intersectionRatio: ratio, isIntersecting: ratio > 0 }]);
  }
  const events = () => Array.from(window.dataLayer ?? []).filter(row => row[0] === "event");
  const names = () => events().map(row => row[1]);
  const observe = () => window.__theObserveCalendar?.(root);
  const reveal = hidden => { document.hidden = hidden; handlers.get("visibilitychange")?.(); };
  return { cards, preview, root, links, fire, view, events, names, observe, observers, window, reveal };
}

test("one plan, each viewed card once, each choice once and all actual outbound clicks", () => {
  const p = planner();
  const stop = p.observe();
  assert.equal(p.observers[0].targets.length, 6);
  p.view(p.cards[0], 0);
  p.view(p.cards[0], 0.005);
  assert.deepEqual(p.names(), []);
  p.view(p.preview);
  p.view(p.preview);
  for (const [i, [key, link]] of Object.entries(p.links).entries()) {
    p.view(p.cards[i]);
    p.view(p.cards[i]);
    p.fire("click", link, { amazonPhoto: "true" });
    p.fire("click", link);
    const rows = p.events().slice(-4);
    assert.deepEqual(rows.map(e => e[1]), [
      "calendar_product_view", "calendar_product_choice", "amazon_affiliate_click", "amazon_affiliate_click",
    ]);
    for (const [, , fields] of rows) {
      assert.equal(fields.calendar_product, key);
      assert.equal(fields.calendar_profile, defaults.calendarProfile);
      assert.equal(fields.calendar_state, "default");
      assert.equal(fields.calendar_offers, "p11111");
    }
    assert.equal(rows[2][2].placement_id, "calendar-planner-" + key + "-photo");
    assert.equal(rows[3][2].placement_id, "calendar-planner-" + key);
    for (const [, , fields] of rows.slice(2)) {
      assert.equal(fields.amazon_asin, calendarProducts[key].models.product);
      assert.equal(fields.affiliate_tag, calendarProducts[key].tag);
      assert.deepEqual(new URL(fields.link_url).searchParams.getAll("tag"), [fields.affiliate_tag]);
    }
  }
  assert.equal(p.names().length, 21);
  assert.equal(p.names()[0], "calendar_plan_view");
  assert.equal(p.events()[0][2].calendar_product, undefined);
  stop();
});

test("edits and exclusions produce distinct paths even with the same product still visible", () => {
  const p = planner();
  const first = p.observe();
  p.view(p.cards[1]);
  const edited = { calendarProfile: "rent-humid-0000000000000000", calendarState: "edited", calendarOffers: "p11010" };
  Object.assign(p.root.dataset, edited);
  p.view(p.cards[3]); // stale observer before effect cleanup
  first();
  const second = p.observe();
  p.view(p.cards[1]);
  p.view(p.cards[3], 1, p.observers[0]); // callback queued before disconnection
  second();
  p.root.dataset.calendarOffers = "p01010";
  const third = p.observe();
  p.view(p.cards[1]);
  third();
  Object.assign(p.root.dataset, defaults);
  p.observe();
  p.view(p.cards[1]);
  assert.deepEqual(p.names(), Array(3).fill(["calendar_plan_view", "calendar_product_view"]).flat());
  assert.deepEqual(p.events().filter(row => row[1] === "calendar_product_view")
    .map(row => [row[2].calendar_profile, row[2].calendar_offers]), [
      [defaults.calendarProfile, "p11111"], [edited.calendarProfile, "p11010"], [edited.calendarProfile, "p01010"],
    ]);
});

test("an immediate click backfills exposure without inflating a later observer count", () => {
  const p = planner();
  p.fire("click", p.links.film);
  p.observe();
  p.view(p.cards[4]);
  p.view(p.preview);
  assert.deepEqual(p.names(), [
    "calendar_plan_view", "calendar_product_view", "calendar_product_choice", "amazon_affiliate_click",
  ]);
  const other = planner();
  delete other.window.IntersectionObserver;
  assert.equal(other.observe(), undefined);
  other.fire("click", other.links.film);
  assert.deepEqual(other.names(), p.names());
});

test("no analytics on the opt-in control and no profile when unchecked, revoked, unmatched or invalid", () => {
  const p = planner();
  for (const type of ["click", "input", "change"]) p.fire(type, null, { theField: "calendar-consent" });
  const stop = p.observe();
  delete p.root.dataset.calendarProfile;
  p.view(p.cards[0]);
  stop();
  p.view(p.cards[1]);
  assert.deepEqual(p.names(), []);
  for (const [field, value] of [
    ["calendarProfile", undefined], ["calendarProfile", "private description"],
    ["calendarState", "unknown"], ["calendarOffers", "p11111-invalid"],
  ]) {
    Object.assign(p.root.dataset, defaults, { [field]: value });
    assert.equal(p.observe(), undefined);
    p.fire("click", p.links.alarm);
  }
  Object.assign(p.root.dataset, defaults);
  p.root.dataset.calendarOffers = "p10111";
  p.fire("click", p.links.alarm);
  Object.assign(p.root.dataset, defaults);
  p.links.alarm.dataset.amazonAsin = "B000095RC8";
  p.fire("click", p.links.alarm);
  p.links.humidity.dataset.placementId = "calendar-february-humidity";
  p.fire("click", p.links.humidity);
  p.links.film.dataset.placementId = "calendar-year-film";
  p.fire("click", p.links.film);
  p.window.location = new URL("https://example.test/other-page");
  p.fire("click", p.links.temperature);
  assert.equal(p.events().length, 9);
  for (const [, name, fields] of p.events()) {
    assert.equal(name, "amazon_affiliate_click");
    assert.ok(!Object.keys(fields).some(key => key.startsWith("calendar_")));
  }
  assert.doesNotMatch(JSON.stringify(p.events()), /private description/);
});

test("hidden tabs, detached planners, QA and stale callbacks cannot register impressions", () => {
  const p = planner();
  const stop = p.observe();
  p.reveal(true);
  p.view(p.cards[2]);
  assert.deepEqual(p.names(), []);
  p.reveal(false);
  p.view(p.cards[1]);
  p.root.isConnected = false;
  p.view(p.cards[2]);
  p.root.isConnected = true;
  stop();
  p.view(p.cards[2]);
  assert.deepEqual(p.names(), ["calendar_plan_view", "calendar_product_view"]);
  const qa = planner(base + "?qa=1");
  assert.equal(qa.observe(), undefined);
  qa.fire("click", qa.links.temperature);
  assert.deepEqual(qa.names(), []);
});
