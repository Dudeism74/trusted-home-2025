import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const source = read("public/the-analytics.js");
const cameraPath = "/guides/outdoor-security-cameras-without-subscription";

// No network or real analytics. Use the actual guide links and inspect queued calls.
function visit(path, storage = new Map(), script = source) {
  const scripts = [];
  const listeners = [];
  const anchors = [];
  class Element {
    closest(selector) {
      if (selector === "a[href]") return this.link;
      if (selector === "[data-the-tool]") return this.tool;
      if (selector === "button, [data-the-action]") return this.control;
      assert.fail(selector);
    }
    matches(selector) { return selector === "input, select, textarea"; }
  }
  const window = {
    location: new URL(path, "https://example.test"),
    sessionStorage: {
      getItem: (key) => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
    },
  };
  const document = {
    querySelectorAll: () => anchors,
    getElementsByTagName: () => [{ parentNode: { insertBefore: s => scripts.push(s) } }],
    createElement: () => ({ dataset: {} }),
    head: { appendChild: (script) => scripts.push(script) },
    addEventListener(type, listener, capture) {
      assert.equal(capture, true);
      listeners.push({ type, listener });
    },
  };
  const context = vm.createContext({ window, document, Element, URL, URLSearchParams });
  const boot = () => vm.runInContext(script, context);
  boot();
  const fire = (type, props) => {
    const target = Object.assign(new Element(), props);
    for (const entry of listeners) if (entry.type === type) entry.listener({ type, target });
  };
  const click = (href, dataset = {}, textContent = "View on Amazon") => {
    const link = { href, dataset, textContent };
    anchors.push(link);
    fire("click", { link });
  };
  const calls = (type) => Array.from(window.dataLayer || []).filter((call) => call[0] === type);
  return { window, scripts, listeners, boot, click, calls, fire, anchors };
}

test("the app layout and static guides share one GA4 installation", () => {
  const layout = read("app/layout.tsx");
  assert.equal(layout.match(/src="\/the-analytics\.js"/g)?.length, 1);
  assert.match(layout, /<script defer src="\/the-analytics\.js" \/>/);
  assert.doesNotMatch(layout, /GoogleAnalyticsTracking|googletagmanager\.com/);
  const page = visit("/");
  page.boot();
  assert.deepEqual(page.listeners.map(entry => entry.type), ["click", "input", "change"]);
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
    const tag = path === cameraPath ? "thecameras00-20" : "thebenchtools-20";
    const asins = path === cameraPath
      ? ["B0C48DZJ6Y", "B07K74GWX5", "B0CLJCZLJN", "B0CLJCZLJN", "B0CLJCZLJN",
          "B0C48DZJ6Y", "B07K74GWX5", "B0CLJCZLJN", "B0CLJCZLJN"]
      : ["B00FFA7TGS", "B00002255O", "B00ET5VMTU", "B0842QDW95", "B0FBPB1MJ8",
          "B09486BBLJ", "B07BY8BZ3K", "B0CYN6KGVQ", "B00005RHPD"];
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
      assert.equal(fields.placement_id, fields.link_id);
      ids.add(fields.link_id);
      assert.equal(fields.link_domain, "www.amazon.com");
      assert.equal(fields.affiliate_tag, tag);
      assert.equal(fields.amazon_asin, asins[index]);
      assert.equal(href, "https://www.amazon.com/dp/" + asins[index] + "/ref=nosim?tag=" + tag);
    }
    assert.equal(ids.size, 9);
  });
}

test("the earbud link and photo keep the same guide attribution after hydration", () => {
  const path = "/guides/sleep-earbuds-snoring";
  const page = visit(path);
  const id = "sleep-a30-special";
  const dataset = { linkId: id, placementId: id, amazonAsin: "B0FYFRW3BX", affiliateTag: "thesleepguide0b-20" };
  const href = "https://www.amazon.com/dp/B0FYFRW3BX";
  page.click(href + "/ref=nosim?tag=" + dataset.affiliateTag, dataset);
  const link = { dataset, href: href + "?tag=" + dataset.affiliateTag + "&linkCode=ogi" };
  page.fire("click", { link, dataset: { amazonPhoto: "true" } });
  page.fire("click", { link, dataset: {} });
  const events = page.calls("event");
  assert.deepEqual(events.map(e => e[2].placement_id), [id, id + "-photo", id]);
  for (const [, name, details] of events) {
    assert.equal(name, "amazon_affiliate_click");
    assert.equal(details.link_id, id);
    assert.equal(details.amazon_asin, dataset.amazonAsin);
    assert.equal(details.affiliate_tag, dataset.affiliateTag);
    assert.equal(details.page_path, path);
  }
});

test("client navigation uses the current page and supports short links and existing labels", () => {
  const page = visit("/");
  page.window.location = new URL("https://example.test/guides/sleep-earbuds-snoring");
  const shortLink = "https://link.amazon/test";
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
    page.fire("input", { tool: { dataset: { theTool: "calculator" } } });
    assert.equal(page.window.__trustedEssentialsQa, true);
    assert.equal(page.window.dataLayer, undefined);
    assert.equal(page.scripts.length, 0);
    assert.equal(page.listeners.length, 0);
  }
});

test("affiliate placement is distinct from link ID and campaign parameters stay in the location", () => {
  const page = visit("/guide?utm_source=chatgpt.com&utm_medium=referral#price");
  const href = "https://amzn.to/short";
  const [first, second, third] = ["", "", "bottom"].map(placementId => ({
    dataset: { linkId: "same", placementId }, href,
  }));
  page.anchors.push(first, second, third);
  for (const link of [first, second, third, first]) page.fire("click", { link });
  const events = page.calls("event");
  assert.deepEqual(events.map(e => e[2].placement_id), ["same-1", "same-2", "bottom", "same-1"]);
  for (const [, name, fields] of events) {
    assert.equal(name, "amazon_affiliate_click");
    assert.equal(fields.link_id, "same");
    assert.equal(fields.page_path, "/guide");
    assert.equal(fields.page_location, page.window.location.href);
    assert.equal(fields.affiliate_tag, undefined);
    assert.equal(fields.amazon_asin, undefined);
  }
});

test("tool use counts once per path and tool, explicit actions never contain field contents", () => {
  const page = visit("/calculator");
  const target = { tool: { dataset: { theTool: "fan" } }, value: "private measurement" };
  page.fire("input", { value: "contact@example.test" });
  page.fire("input", target);
  page.fire("change", target);
  page.fire("click", { ...target, control: { dataset: {} } });
  page.fire("click", { ...target, control: { disabled: true, dataset: { theAction: "print" } } });
  for (const theAction of ["print", "share", "copy_link", "unknown"]) {
    page.fire("click", { ...target, control: { dataset: { theAction } } });
  }
  page.window.location = new URL("https://example.test/worksheet");
  page.fire("change", target);
  page.fire("click", { tool: { dataset: { theTool: "vacuum-picker" } }, control: { dataset: {} } });
  const events = page.calls("event");
  assert.deepEqual(events.map(e => e[1]), [
    "tool_use", "tool_print", "tool_share", "tool_copy_link", "tool_use", "tool_use",
  ]);
  for (const [, , fields] of events) {
    assert.deepEqual(Object.keys(fields).sort(), ["page_location", "page_path", "tool_id", "transport_type"]);
    assert.ok(["fan", "vacuum-picker"].includes(fields.tool_id));
  }
  assert.doesNotMatch(JSON.stringify(events), /private measurement|contact@example/);
});

test("results, edits and print clicks stay distinct on a shared calculator and worksheet", () => {
  const page = visit("/essential-cordless-power-tools-diyers");
  const tool = { dataset: { theTool: "cordless-kit" } };
  const price = { tool, dataset: { theField: "calculator" }, value: "348.37" };
  const note = { tool, dataset: { theField: "worksheet" }, value: "sensitive notes" };
  page.fire("click", { tool, control: { dataset: { theAction: "example" } } });
  page.fire("click", { tool, control: { dataset: { theAction: "reset" } } });
  assert.equal(page.calls("event").length, 0);
  page.fire("change", price); // incomplete comparison
  page.fire("input", note);
  page.fire("change", note);
  tool.dataset.theResult = "ready";
  page.fire("change", note);
  page.fire("change", { tool, dataset: {} }); // unit or comparison mode
  page.fire("input", price);
  assert.deepEqual(page.calls("event").map(e => e[1]), ["tool_use", "worksheet_edit"]);
  page.fire("change", price);
  page.fire("change", price);
  page.fire("click", { tool, control: { dataset: { theAction: "print" } } });
  page.fire("click", { tool, control: { dataset: { theAction: "reset" } } });
  const events = page.calls("event");
  assert.deepEqual(events.map(e => e[1]), [
    "tool_use", "worksheet_edit", "calculator_result", "tool_print",
  ]);
  for (const [, , fields] of events) {
    assert.equal(fields.tool_id, "cordless-kit");
    assert.deepEqual(Object.keys(fields).sort(), ["page_location", "page_path", "tool_id", "transport_type"]);
  }
  assert.doesNotMatch(JSON.stringify(events), /348\.37|sensitive notes/);
});

test("examples are passive and valid results are counted once per tool and path", () => {
  const page = visit("/tools");
  for (const theTool of ["window-draft", "room-calculator", "pad-estimator"]) {
    const tool = { dataset: { theTool, theResult: "ready" } };
    page.fire("change", { tool, dataset: {} });
    page.fire("change", { tool, dataset: { theField: "calculator" } });
    page.fire("change", { tool, dataset: { theField: "calculator" } });
  }
  const results = page.calls("event").filter(e => e[1] === "calculator_result");
  assert.deepEqual(results.map(e => e[2].tool_id), ["window-draft", "room-calculator", "pad-estimator"]);
  const qa = visit("/tools?qa=1");
  qa.fire("change", {
    tool: { dataset: { theTool: "window-draft", theResult: "ready" } },
    dataset: { theField: "calculator" },
  });
  assert.equal(qa.calls("event").length, 0);
});

test("a product photo and its button each queue one event with the same article tag", () => {
  const page = visit("/essential-cordless-power-tools-diyers");
  const link = {
    href: "https://www.amazon.com/dp/B00ET5VMTU?tag=thecordless-20&linkCode=ogi",
    textContent: "View drill kit on Amazon",
    dataset: { amazonAsin: "B00ET5VMTU", affiliateTag: "thecordless-20",
      linkId: "cordless-drill-kit", placementId: "cordless-drill-kit-calculator" },
  };
  page.fire("click", { link, dataset: { amazonPhoto: "true" } });
  page.fire("click", { link, dataset: {} });
  const events = page.calls("event");
  assert.deepEqual(events.map(e => e[2].placement_id), [
    "cordless-drill-kit-calculator-photo", "cordless-drill-kit-calculator",
  ]);
  for (const [, name, details] of events) {
    assert.equal(name, "amazon_affiliate_click");
    assert.equal(details.link_id, "cordless-drill-kit");
    assert.equal(details.affiliate_tag, "thecordless-20");
    assert.equal(details.link_url, link.href);
  }
});

test("a direct checklist PDF click is separate from the print dialog", () => {
  const page = visit("/home-maintenance-checklist");
  page.fire("click", {
    tool: { dataset: { theTool: "home-maintenance-checklist" } },
    control: { dataset: { theAction: "download_pdf" } },
  });
  assert.deepEqual(page.calls("event").map(e => e[1]), ["checklist_pdf_click"]);
});

test("calendar actions distinguish downloads from one-time save clicks without exposing the plan", () => {
  const path = "/home-maintenance-calendar";
  const page = visit(path);
  const tool = { dataset: { theTool: "home-maintenance-calendar" } };
  page.fire("input", { tool, value: "Private description of my rental" });
  page.fire("change", { tool, value: "2027-03-18" });
  page.fire("click", { tool, control: { disabled: true, dataset: { theAction: "calendar_download" } } });
  for (const theAction of ["calendar_download", "calendar_text", "print"]) {
    page.fire("click", { tool, control: { dataset: { theAction }, value: "private-plan" } });
  }
  const link = {
    dataset: { theAction: "calendar_save" },
    href: "blob:https://example.test/private-plan",
    textContent: "Private calendar",
  };
  page.fire("click", { tool, link, control: link });
  const events = page.calls("event");
  assert.deepEqual(events.map(e => e[1]), [
    "tool_use", "calendar_download", "calendar_text_download", "tool_print", "calendar_save_click",
  ]);
  for (const [, , fields] of events) {
    assert.deepEqual(Object.keys(fields).sort(), ["page_location", "page_path", "tool_id", "transport_type"]);
    assert.equal(fields.tool_id, tool.dataset.theTool);
    assert.equal(fields.page_path, path);
    assert.equal(fields.page_location, page.window.location.href);
  }
  assert.doesNotMatch(JSON.stringify(events), /private|2027-03-18|blob:/i);
  const qa = visit(path + "?qa=1");
  qa.fire("click", { tool, link, control: link });
  assert.equal(qa.calls("event").length, 0);
});

test("the same suggested item distinguishes planner and calendar return clicks under one dedicated ID", () => {
  const path = "/home-maintenance-calendar";
  const query = "?month=february&tools=humidity.alarm&utm_source=home_calendar"
    + "&utm_medium=referral&utm_campaign=the_personal_planner&utm_content=february#suggested-products";
  const page = visit(path);
  const dataset = { amazonAsin: "B000JOK11K", affiliateTag: "thecalendar-20", placementId: "calendar-planner-alarm" };
  const href = "https://www.amazon.com/dp/B000JOK11K/ref=nosim?tag=thecalendar-20";
  page.click(href, dataset);
  page.window.location = new URL(path + query, page.window.location);
  const link = { href, dataset: { ...dataset, placementId: "calendar-february-alarm" } };
  page.fire("click", { link, dataset: { amazonPhoto: "true" } });
  page.fire("click", { link });
  const events = page.calls("event");
  assert.deepEqual(events.map(e => e[2].placement_id), [
    "calendar-planner-alarm", "calendar-february-alarm-photo", "calendar-february-alarm",
  ]);
  for (const [i, [, name, fields]] of events.entries()) {
    assert.equal(name, "amazon_affiliate_click");
    assert.equal(fields.affiliate_tag, "thecalendar-20");
    assert.equal(fields.amazon_asin, "B000JOK11K");
    assert.equal(fields.link_url, href);
    assert.equal(fields.page_path, path);
    assert.equal(fields.page_location, "https://example.test" + path + (i ? query : ""));
  }
});

test("the checklist retains its historical print event alongside tool_print", () => {
  const page = visit("/home-maintenance-checklist");
  page.fire("click", {
    tool: { dataset: { theTool: "home-maintenance-checklist" } },
    control: { dataset: { theAction: "print" } },
  });
  const events = page.calls("event");
  assert.deepEqual(events.map(e => e[1]), ["tool_print", "print_home_maintenance_checklist"]);
  assert.equal(events[0][2].tool_id, events[1][2].event_label);
  assert.equal(events[1][2].event_category, "engagement");
});

test("ad scripts load asynchronously outside hydration, once, and skip QA sessions", () => {
  const layout = read("app/layout.tsx");
  assert.doesNotMatch(layout, /beforeInteractive/);
  const setup = layout.match(/const advertisingSetup = `([\s\S]*?)`;/)[1]
    .replace(/\$\{(\w+)\}/g, (_, key) => layout.match(new RegExp('const ' + key + ' = "([^"]+)"'))[1]);
  const live = visit("/", new Map(), setup);
  live.boot();
  assert.equal(live.scripts.length, 2);
  assert.ok(live.scripts.every(script => script.async));
  assert.equal(live.scripts[0].crossOrigin, "anonymous");
  assert.match(live.scripts[0].src, /adsbygoogle\.js\?client=ca-pub-2173466789348999$/);
  assert.equal(live.scripts[1].src, "https://bzrcdn.openai.com/sdk/oaiq.min.js");
  assert.equal(live.window.oaiq.q.length, 1);
  assert.equal(live.window.oaiq.q[0][1].pixelId, "CJt53jFYSRyQWMHHfozm12");
  const session = new Map();
  for (const page of [visit("/?qa=1", session, setup), visit("/guide", session, setup),
    visit("/?qa=1", null, setup), visit("/guide", session)]) {
    assert.equal(page.window.__trustedEssentialsQa, true);
    assert.equal(page.window.oaiq, undefined);
    assert.equal(page.scripts.length, 0);
  }
  const ads = read("app/components/openai-ads-tracking.tsx");
  assert.match(ads, /custom_event_name: "amazon_outbound_click"/);
  assert.match(ads, /url.hostname === "link.amazon"/);
  assert.doesNotMatch(ads, /amazon_affiliate_click/);
});

test("resource products use page-specific tags and keep their editorial placement IDs", () => {
  const resources = read("app/lib/resources.ts") + read("app/lib/additional-resources.ts");
  const links = [...resources.matchAll(/amazonAsin: "([^"]+)",\s+affiliateTag: "([^"]+)",\s+placementId: "([^"]+)",\s+href: "(https:\/\/www\.amazon\.com\/dp\/[^"]+)"/g)];
  const expected = {
    "bathroom-humidity-meter": ["B01H1R0K68", "thebathmold-20"],
    "refrigerator-temperature-check": ["B005KDEFNK", "thefridgefix-20"],
    "dryer-vent-cleaning": ["B0014CN8Y8", "thedryerfix-20"],
  };
  assert.equal(links.length, 3);
  for (const [, asin, tag, placement, href] of links) {
    assert.deepEqual([asin, tag], expected[placement]);
    assert.equal(href, "https://www.amazon.com/dp/" + asin + "/ref=nosim?tag=" + tag);
  }
});

test("the three Shark placements remain distinct without an Amazon-generated link ID", () => {
  const page = visit("/guides/shark-wandvac-wv201");
  const href = "https://www.amazon.com/dp/B07FX5K4D6/ref=nosim?tag=thewandvac-20";
  assert.ok(read("app/lib/products.ts").includes('"' + href + '"'));
  for (let i = 0; i < 3; i++) page.anchors.push({
    href, dataset: { amazonAsin: "B07FX5K4D6", affiliateTag: "thewandvac-20" },
  });
  for (const link of page.anchors) page.fire("click", { link });
  const events = page.calls("event");
  assert.equal(new Set(events.map(event => event[2].placement_id)).size, 3);
  assert.ok(events.every(event => !event[2].link_id && event[2].affiliate_tag === "thewandvac-20"));
});
