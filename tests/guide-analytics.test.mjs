import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const source = read("public/the-analytics.js");
const cameraPath = "/guides/outdoor-security-cameras-without-subscription";

// No network or real analytics. Use the actual guide links and inspect queued calls.
function visit(path, storage = new Map()) {
  const scripts = [];
  const listeners = [];
  class Element {
    closest(selector) {
      assert.equal(selector, "a[href]");
      return this.link;
    }
  }
  const window = {
    location: new URL(path, "https://example.test"),
    sessionStorage: {
      getItem: (key) => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
    },
  };
  const document = {
    createElement: () => ({ dataset: {} }),
    head: { appendChild: (script) => scripts.push(script) },
    addEventListener(type, listener, capture) {
      assert.equal(type, "click");
      assert.equal(capture, true);
      listeners.push(listener);
    },
  };
  const context = vm.createContext({ window, document, Element, URL, URLSearchParams });
  const boot = () => vm.runInContext(source, context);
  boot();
  const click = (href, dataset = {}, textContent = "View on Amazon") => {
    const target = new Element();
    target.link = { href, dataset, textContent };
    for (const listener of listeners) listener({ target });
  };
  const calls = (type) => (window.dataLayer || []).filter((call) => call[0] === type);
  return { window, scripts, listeners, boot, click, calls };
}

test("the app layout and static guides share one GA4 installation", () => {
  const layout = read("app/layout.tsx");
  assert.equal(layout.match(/src="\/the-analytics\.js"/g)?.length, 1);
  assert.match(layout, /<script defer src="\/the-analytics\.js" \/>/);
  assert.doesNotMatch(layout, /GoogleAnalyticsTracking|googletagmanager\.com/);
  const page = visit("/");
  page.boot();
  assert.equal(page.listeners.length, 1);
  assert.equal(page.scripts.length, 1);
  assert.equal(page.calls("config").length, 1);
  const [, id, config] = page.calls("config")[0];
  assert.equal(id, "G-C48XPCKD7E");
  assert.equal(config.send_page_view, true);
  assert.equal(config.allow_google_signals, false);
  assert.equal(config.allow_ad_personalization_signals, false);
  assert.equal(page.scripts[0].src, "https://www.googletagmanager.com/gtag/js?id=" + id);
});

for (const path of [cameraPath, "/workbench-tools"]) {
  test(path + " queues one labeled event for each of its nine links", () => {
    const html = read("app" + path + "/guide.html");
    assert.equal(html.match(/<script defer src="\/the-analytics\.js"><\/script>/g)?.length, 1);
    const page = visit(path);
    const ids = new Set();
    const anchors = [...html.matchAll(/<a\b([^>]*?)href="(https:\/\/(?:link\.amazon|www\.amazon\.com)\/[^"]+)"([^>]*)>([^<]*)<\/a>/g)];
    assert.equal(anchors.length, 9);
    for (const [index, [, before, href, after, label]] of anchors.entries()) {
      const attrs = before + after;
      assert.match(attrs, /rel="sponsored nofollow"/);
      const dataset = {};
      for (const [, key, value] of attrs.matchAll(/data-([a-z-]+)="([^"]+)"/g)) {
        dataset[key.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value;
      }
      page.click(href, dataset, label);
      assert.equal(page.calls("event").length, index + 1);
      const [, name, fields] = page.calls("event")[index];
      assert.equal(name, "amazon_affiliate_click");
      assert.equal(fields.link_url, href);
      assert.equal(fields.link_text, label);
      assert.equal(fields.page_path, path);
      assert.equal(fields.transport_type, "beacon");
      assert.ok(fields.link_id && fields.product_name);
      ids.add(fields.link_id);
      if (path === cameraPath) {
        assert.equal(fields.link_domain, "link.amazon");
        assert.equal(fields.affiliate_tag, undefined);
        assert.equal(fields.amazon_asin, undefined);
      } else {
        assert.equal(fields.affiliate_tag, new URL(href).searchParams.get("tag"));
        assert.equal(fields.amazon_asin, new URL(href).pathname.split("/").pop());
      }
    }
    assert.equal(ids.size, 9);
  });
}

test("client navigation uses the current page and supports short links and existing labels", () => {
  const page = visit("/");
  page.window.location = new URL("https://example.test/guides/sleep-earbuds-snoring");
  const shortLink = read("app/guides/sleep-earbuds-snoring/page.tsx").match(/specialLink = "(https:\/\/link\.amazon\/[^"]+)"/)[1];
  page.click(shortLink);
  assert.equal(page.calls("event")[0][2].page_path, "/guides/sleep-earbuds-snoring");
  for (const domain of ["amzn.to", "amazon.com", "www.amazon.com"]) {
    page.click("https://" + domain + "/item", { campaignId: " home " });
  }
  assert.equal(page.calls("event").length, 4);
  assert.equal(page.calls("event")[3][2].campaign_id, "home");
  for (const href of ["https://link.amazon.example.org/", "https://fakeamazon.com/",
    "https://example.test/", "ftp://amazon.com/", "invalid"]) page.click(href);
  assert.equal(page.calls("event").length, 4);
});

test("explicit and remembered QA visits suppress GA4, even with blocked storage", () => {
  const session = new Map();
  for (const page of [visit("/?qa=1", session), visit(cameraPath, session),
    visit("/workbench-tools?qa=1", null)]) {
    page.click("https://link.amazon/test");
    assert.equal(page.window.__trustedEssentialsQa, true);
    assert.equal(page.window.dataLayer, undefined);
    assert.equal(page.scripts.length, 0);
    assert.equal(page.listeners.length, 0);
  }
});
