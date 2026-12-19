import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

// Verify the rendered values against the site's existing source of truth.
const layout = await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8");
const googleVerificationToken = layout.match(/\bgoogle:\s*["']([a-zA-Z0-9_-]{30,})["']/)?.[1];
assert.ok(googleVerificationToken, "Layout needs a Google verification value");
const verificationFiles = (await readdir(new URL("../public/", import.meta.url)))
  .filter(name => /^google[a-f0-9]+\.html$/i.test(name));
assert.equal(verificationFiles.length, 1);
const googleVerificationFile = "google-site-verification: " + verificationFiles[0];
const adsensePublisherId = "ca-pub-2173466789348999";

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
const workerPromise = import(workerUrl.href).then((module) => module.default);

const env = {
  ASSETS: {
    fetch: async () => new Response("Not found", { status: 404 }),
  },
};

const ctx = {
  waitUntil() {},
  passThroughOnException() {},
};

async function render(pathname) {
  const worker = await workerPromise;
  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
      redirect: "manual",
    }),
    env,
    ctx,
  );
}

test("renders the homepage without obsolete keyword metadata", async () => {
  const response = await render("/");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.match(html, developmentPreviewMeta);
  assert.doesNotMatch(html, /<meta[^>]+\bname=["']keywords["'][^>]*>/i);
  assert.match(html, /href=["']\/guides["']/i);
  assert.match(html, /Dreame PM20/i);
  assert.doesNotMatch(html, /Shark WANDVAC WV201/i);
  assert.match(html, /CJt53jFYSRyQWMHHfozm12/i);
  assert.match(html, /https:\/\/bzrcdn\.openai\.com\/sdk\/oaiq\.min\.js/i);
  assert.match(
    html,
    new RegExp(
      `<meta(?=[^>]*\\bname=["']google-site-verification["'])(?=[^>]*\\bcontent=["']${googleVerificationToken}["'])[^>]*>`,
      "i",
    ),
  );
  assert.match(
    html,
    new RegExp(
      `<meta(?=[^>]*\\bname=["']google-adsense-account["'])(?=[^>]*\\bcontent=["']${adsensePublisherId}["'])[^>]*>`,
      "i",
    ),
  );
  assert.match(
    html,
    new RegExp(
      `https://pagead2\\.googlesyndication\\.com/pagead/js/adsbygoogle\\.js\\?client=${adsensePublisherId}`,
      "i",
    ),
  );
});

test("packages the permanent Google Search Console verification file", async () => {
  const contents = await readFile(
    new URL(
      "../dist/client/" + verificationFiles[0],
      import.meta.url,
    ),
    "utf8",
  );

  assert.equal(contents.trim(), googleVerificationFile);
});

test("renders a dedicated buying guide directory", async () => {
  const response = await render("/guides");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /Buying guide library/i);
  assert.match(html, /Dreame AirPursue PM20/i);
  assert.match(html, /The First 5 Cordless Power Tools for Home DIY/i);
  assert.doesNotMatch(html, /Solo Stove Pi Prime/i);
  assert.doesNotMatch(html, /Dreame A3 AWD Pro 3500/i);
  assert.doesNotMatch(html, /LABIGO Portable Carpet Cleaner/i);
  assert.doesNotMatch(html, /Shark WANDVAC WV201/i);
  assert.doesNotMatch(html, /Cosori TWINFRY 9 Qt/i);
  assert.match(
    html,
    /<link[^>]+\brel=["']canonical["'][^>]+\bhref=["']https:\/\/www\.trustedhomeessentials\.com\/guides["']/i,
  );
});

test("LABIGO guide preserves Creator Connections attribution and evidence limits", async () => {
  const response = await render("/guides/labigo-portable-carpet-cleaner");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /LABIGO Portable Carpet Cleaner/i);
  assert.match(html, /B0FNRPHPLD/i);
  assert.match(html, /amzn1\.campaign\.3P9W9BCD0E7W9/i);
  assert.match(
    html,
    /linkId=823f726d622296caffd730ec6dfad265/i,
  );
  assert.match(html, /thelabigo-20/i);
  assert.match(html, /specification based assessment/i);
  assert.match(html, /not a hands on cleaning test/i);
  assert.match(html, /extra commission through Amazon Creator Connections/i);
  assert.match(
    html,
    /on eligible purchases while the campaign is active/i,
  );
  assert.match(
    html,
    /<link[^>]+\brel=["']canonical["'][^>]+\bhref=["']https:\/\/www\.trustedhomeessentials\.com\/guides\/labigo-portable-carpet-cleaner["']/i,
  );
  assert.match(html, /"@type":"Article"/i);
  assert.match(html, /"@type":"BreadcrumbList"/i);
  assert.match(html, /"@type":"FAQPage"/i);
});

test("guide HTML has a useful comment fallback before JavaScript loads", async () => {
  const response = await render("/guides/solo-stove-pi-prime");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.doesNotMatch(html, /Loading comments\.\.\./i);
  assert.match(html, /No published comments yet/i);
  assert.match(
    html,
    /https:\/\/www\.trustedhomeessentials\.com\/guides\/solo-stove-pi-prime/i,
  );
  assert.match(html, /data-product-name=["']Solo Stove Pi Prime["']/i);
  assert.match(html, /data-amazon-asin=["']B0FNPPGKHW["']/i);
});

test("privacy page discloses advertising and conversion measurement", async () => {
  const response = await render("/privacy");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /OpenAI Ads measurement pixel/i);
  assert.match(html, /clicks from our guides to Amazon/i);
  assert.match(html, /Automatic advanced matching is enabled/i);
  assert.match(html, /Raw contact information is not sent to OpenAI/i);
  assert.match(html, /does not tell Trusted Home Essentials.*purchases on Amazon/is);
  assert.match(html, /connected to Google AdSense for site review/i);
  assert.match(html, /Third party vendors, including Google, may use cookies/i);
  assert.match(html, /Google Ads Settings/i);
  assert.match(html, /AboutAds\.info/i);
});

test("Cosori guide keeps the accepted campaign attribution and editorial disclosure", async () => {
  const response = await render("/guides/cosori-twinfry-9qt");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /Cosori TWINFRY 9 Qt/i);
  assert.match(html, /B0GLX9TGJV/i);
  assert.match(html, /amzn1\.campaign\.3RW31B8BPFG3K/i);
  assert.match(html, /thetwinfry-20/i);
  assert.match(html, /not a hands-on cooking test/i);
  assert.match(
    html,
    /https:\/\/cosori\.com\/products\/cosori-twinfry-9-quart-double-air-fryer/i,
  );
});

test("legacy equivalents use permanent redirects", async () => {
  const redirects = new Map([
    ["/articles", "/troubleshooting"],
    ["/our-blog", "/guides"],
    ["/privacy-policy", "/privacy"],
    ["/home", "/"],
    ["/guides/dreame-z1-pro", "/guides/dreame-a3-awd-pro"],
  ]);

  for (const [pathname, destination] of redirects) {
    const response = await render(pathname);
    assert.equal(response.status, 308, pathname);
    assert.equal(
      new URL(response.headers.get("location"), "http://localhost").pathname,
      destination,
      pathname,
    );
  }
});

test("unrelated retired root articles return Gone instead of soft redirecting", async () => {
  const response = await render("/retired-example-article");
  assert.equal(response.status, 410);
  assert.equal(response.headers.get("location"), null);
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
});

test("robots file explicitly permits AdSense crawlers", async () => {
  const response = await render("/robots.txt");
  const body = await response.text();

  assert.equal(response.status, 200);
  assert.match(body, /User-Agent: Mediapartners-Google/i);
  assert.match(body, /User-Agent: Google-Display-Ads-Bot/i);
  assert.match(body, /Allow: \/$/m);
});

test("sitemap exposes the curated high-value public set", async () => {
  const response = await render("/sitemap.xml");
  const xml = await response.text();
  const urls = xml.match(/<url>/g) ?? [];

  assert.equal(response.status, 200);
  assert.equal(urls.length, 25);
  assert.match(xml, /home-maintenance-calendar<\/loc>/);
  for (const path of ["guides/best-vacuum-for-long-hair", "guides/hard-floor-mops",
    "guides/sleep-earbuds-snoring", "air-purifier-cadr-room-size-guide"]) {
    assert.ok(xml.includes("<loc>https://www.trustedhomeessentials.com/" + path + "</loc>"));
  }
  assert.match(
    xml,
    /<loc>https:\/\/www\.trustedhomeessentials\.com\/diagnostic-method<\/loc>/i,
  );
  assert.match(
    xml,
    /<loc>https:\/\/www\.trustedhomeessentials\.com\/guides\/dreame-pm20<\/loc>/i,
  );
  assert.match(
    xml,
    /<loc>https:\/\/www\.trustedhomeessentials\.com\/whirlpool-oven-igniter-glows-but-wont-heat<\/loc>/i,
  );
  assert.match(
    xml,
    /<loc>https:\/\/www\.trustedhomeessentials\.com\/pre-service-home-hvac-water-heater-inspection<\/loc>\s*<lastmod>2026-09-19T12:00:00\.000Z<\/lastmod>/i,
  );
  assert.match(
    xml,
    /<loc>https:\/\/www\.trustedhomeessentials\.com\/essential-cordless-power-tools-diyers<\/loc>/i,
  );
  assert.match(
    xml,
    /<loc>https:\/\/www\.trustedhomeessentials\.com\/home-maintenance-checklist<\/loc>/i,
  );
  assert.match(
    xml,
    /<loc>https:\/\/www\.trustedhomeessentials\.com\/stop-drafts-from-windows-without-replacement<\/loc>\s*<lastmod>2026-12-15T12:00:00\.000Z<\/lastmod>/i,
  );
  assert.match(
    xml,
    /<loc>https:\/\/www\.trustedhomeessentials\.com\/bathroom-exhaust-fan-cfm-sizing<\/loc>\s*<lastmod>2026-09-14T12:00:00\.000Z<\/lastmod>/i,
  );
  assert.doesNotMatch(xml, /refrigerator-not-cooling/i);
  assert.doesNotMatch(xml, /guides\/cosori-twinfry-9qt/i);
  assert.doesNotMatch(xml, /guides\/solo-stove-pi-prime/i);
});
test("renders the photographed pre-service home systems inspection", async () => {
  const response = await render("/pre-service-home-hvac-water-heater-inspection");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /What I Found Inspecting My AC, Boiler, and Water Heater Before Annual Service/i);
  assert.match(html, /Bryant 126BNA024-A/i);
  assert.match(html, /Crown AWR070BNT3SU1/i);
  assert.match(html, /Bradford White RG240S6N/i);
  assert.match(html, /no obvious fresh water/i);
  assert.match(html, /ac-insulation-gap\.webp/i);
  assert.match(html, /boiler-overview\.webp/i);
  assert.match(html, /water-heater-paper-towel-check\.webp/i);
  assert.match(html, /\"@type\":\"Article\"/i);
  assert.match(html, /\"@type\":\"FAQPage\"/i);
  assert.doesNotMatch(
    html,
    /<meta(?=[^>]*\\bname=["']robots["'])(?=[^>]*\\bcontent=["'][^"']*noindex[^"']*["'])[^>]*>/i,
  );
});

test("seasonal window and bathroom fan guides show the reviewed decision guidance", async () => {
  const windowResponse = await render(
    "/stop-drafts-from-windows-without-replacement",
  );
  const windowHtml = await windowResponse.text();
  assert.equal(windowResponse.status, 200);
  assert.match(windowHtml, /Reviewed[\s\S]{0,40}December 15, 2026/i);
  assert.match(windowHtml, /id="draft-selector"/);
  assert.match(windowHtml, /How much weatherstripping/i);
  assert.match(windowHtml, /"dateModified":"2026-12-15"/i);
  assert.match(windowHtml, /window draft stopper, an insulation kit or a repair/i);
  assertAmazonLinks(windowHtml, "thewindowdraft-20", ["B00002NCJI"]);

  const noise = await render("/fix-noisy-bathroom-exhaust-fan");
  assert.equal(noise.status, 200);
  const noiseHtml = await noise.text();
  assert.match(noiseHtml, /squeaky bathroom fan/i);
  assert.match(noiseHtml, /bathroom-exhaust-fan-repair-or-replace#fan-fit/);
  const motor = await render("/bathroom-exhaust-fan-repair-or-replace");
  assert.equal(motor.status, 200);
  const motorHtml = await motor.text();
  assert.match(motorHtml, /id="fan-fit"/);
  assert.match(motorHtml, /Black-painted housing/i);
  assert.match(motorHtml, /unpainted silver housing/i);

  const oven = await render("/whirlpool-oven-igniter-glows-but-wont-heat");
  assert.equal(oven.status, 200);
  const ovenHtml = await oven.text();
  assert.match(ovenHtml, /"datePublished":"2026-08-29"/);
  assert.match(ovenHtml, /"dateModified":"2026-12-15"/);
  assert.match(ovenHtml, /id="test"/);

  const sizingResponse = await render("/air-purifier-cadr-room-size-guide");
  assert.equal(sizingResponse.status, 200);
  const sizingHtml = await sizingResponse.text();
  assert.match(sizingHtml, /id="room-calculator"/);
  assert.match(sizingHtml, /Check a purifier/);
  assert.match(sizingHtml, /Find required CADR<\/span>/);
  assert.match(sizingHtml, /200 CFM, or about 340 m³\/h/);
  assert.match(sizingHtml, /5\.9<\/strong>/);
  assert.match(sizingHtml, /href="\/guides\/dreame-pm20"/);

  const fanResponse = await render("/bathroom-exhaust-fan-cfm-sizing");
  const fanHtml = await fanResponse.text();
  assert.equal(fanResponse.status, 200);
  assert.match(fanHtml, /Reviewed[\s\S]{0,40}September 14, 2026/i);
  assert.match(fanHtml, /Compare certified airflow at realistic resistance/i);
  assert.match(fanHtml, /"dateModified":"2026-09-14"/i);
});

test("renders the original diagnostic method and printable worksheet", async () => {
  const response = await render("/diagnostic-method");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /The Maintenance Troubleshooting Method I Use at Home/i);
  assert.match(html, /Printable diagnostic worksheet/i);
  assert.match(html, /failure-mode-first/i);
  assert.match(html, /whirlpool-oven-igniter-glows-but-wont-heat/i);
  assert.match(html, /name=["']symptom["']/i);
  assert.match(html, /name=["']verification["']/i);
  assert.match(html, /\"@type\":\"Article\"/i);
  assert.doesNotMatch(
    html,
    /<meta(?=[^>]*\\bname=["']robots["'])(?=[^>]*\\bcontent=["'][^"']*noindex[^"']*["'])[^>]*>/i,
  );
});

test("generic synthesized troubleshooting pages are held from search indexing", async () => {
  const response = await render("/refrigerator-not-cooling");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(
    html,
    /<meta(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["'][^"']*noindex[^"']*["'])[^>]*>/i,
  );
});


function assertAmazonLinks(html, tag, asins) {
  const links = [...html.matchAll(/<a\b[^>]*\bhref=["']https:\/\/(?:www\.amazon\.com|amzn\.to|link\.amazon)\/[^"']+["'][^>]*>/gi)];
  assert.equal(links.length, asins.length);
  for (const [index, [link]] of links.entries()) {
    const asin = asins[index];
    const attrs = Object.fromEntries([...link.matchAll(/([\w-]+)=["']([^"']*)["']/g)].map(([, k, v]) => [k, v]));
    assert.equal(attrs.href, "https://www.amazon.com/dp/" + asin + "/ref=nosim?tag=" + tag);
    assert.equal(attrs["data-amazon-asin"], asin);
    assert.equal(attrs["data-affiliate-tag"], tag);
    assert.ok(attrs["data-product-name"]);
    assert.match(attrs.rel, /\bsponsored\b/);
    if (tag === "themonthly-20" || tag === "thecordless-20") assert.match(attrs.rel, /\bnofollow\b/);
    assert.doesNotMatch(attrs["data-link-id"] || "", /^(?:[a-f0-9]{32}|amzn1\.campaign\.)/i);
  }
}

for (const [path, tag, asins] of [
  ["/dryer-not-heating", "thedryerfix-20", ["B0014CN8Y8"]],
  ["/refrigerator-not-cooling", "thefridgefix-20", ["B005KDEFNK"]],
  ["/prevent-bathroom-mold-growth-steps", "thebathmold-20", ["B01H1R0K68"]],
  ["/whirlpool-oven-igniter-glows-but-wont-heat", "theovenfix-20", ["B0DYNRLK4G", "B0GCG7LXDY"]],
  ["/", "thefrontpage06-20", ["B0F32TGRMR"]],
  ["/guides/dreame-pm20", "thepm20-20", Array(3).fill("B0F32TGRMR")],
  ["/guides/dreame-a3-awd-pro", "themowera3-20", Array(3).fill("B0GR8TQHV9")],
  ["/guides/solo-stove-pi-prime", "thesolostove-20", Array(3).fill("B0FNPPGKHW")],
  ["/guides/shark-wandvac-wv201", "thewandvac-20", Array(3).fill("B07FX5K4D6")],
]) {
  test(path + " keeps its original products with page-specific Amazon tracking", async () => {
    const response = await render(path);
    assert.equal(response.status, 200);
    assertAmazonLinks(await response.text(), tag, asins);
  });
}

test("renders the printable monthly home maintenance checklist", async () => {
  const response = await render("/home-maintenance-checklist");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /Home maintenance checklist by month/i);
  assert.match(html, /Print or save as PDF/i);
  assert.match(html, /Save as PDF[\s\S]{0,70}Destination/i);
  assert.match(html, /What maintenance should you do every month\?/i);
  assert.match(html, /January: Heating, vents, and cold-weather leaks/i);
  assert.match(html, /December: Annual records and deferred repairs/i);
  assert.match(html, /Source-backed and ungated/i);
  assert.doesNotMatch(html, /https:\/\/www\.amazon\.com\/s\//i);
  assert.doesNotMatch(html, /Browse options on Amazon/i);
  assert.match(html, /As an Amazon Associate I earn from qualifying purchases/i);
  assert.match(html, /Jim has not completed hands-on testing of these exact models/i);
  assert.match(html, /View exact product on Amazon \(paid link\)/i);
  assertAmazonLinks(html, "themonthly-20", ["B01H1R0K68", "B000095RC8", "B000JOK11K", "B06XTP3XD2"]);
  assert.equal((html.match(/data-placement-id=["']checklist-/g) || []).length, 4);
  assert.match(html, /Those checklist tasks intentionally have no shopping link/i);
  assert.match(html, /usfa\.fema\.gov\/prevention\/home-fires/i);
  assert.match(html, /energystar\.gov\/saveathome\/heating-cooling/i);
  assert.match(html, /epa\.gov\/radon/i);
  assert.match(
    html,
    /<meta[^>]+\bproperty=["']og:image["'][^>]+home-maintenance-checklist-social-2026\.webp/i,
  );
  assert.match(html, /"@type":"Article"/i);
  assert.match(html, /"@type":"BreadcrumbList"/i);
  assert.match(html, /"@type":"ItemList"/i);
  assert.match(html, /"@type":"FAQPage"/i);
  assert.match(
    html,
    /<link[^>]+\brel=["']canonical["'][^>]+\bhref=["']https:\/\/www\.trustedhomeessentials\.com\/home-maintenance-checklist["']/i,
  );
});

test("renders the restored cordless power tool guide with visible evidence limits", async () => {
  const response = await render("/essential-cordless-power-tools-diyers");
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /The First 5 Cordless Power Tools for Home DIY/i);
  assert.match(html, /No cordless tool lasts forever/i);
  assert.match(html, /Cordless drill\/driver/i);
  assert.match(html, /Cordless impact driver/i);
  assert.match(html, /Cordless circular saw/i);
  assert.match(html, /Cordless jigsaw/i);
  assert.match(html, /Cordless oscillating multi-tool/i);
  assert.match(html, /Affiliate disclosure/i);
  assertAmazonLinks(html, "thecordless-20", ["B00ET5VMTU", "B00IJ0ALYS"]);
  assert.match(html, /data-link-id=["']cordless-drill-kit["']/i);
  assert.match(html, /data-placement-id=["']cordless-drill-kit-calculator["']/);
  assert.match(html, /data-placement-id=["']cordless-starter-kit-calculator["']/);
  assert.match(html, /Drill kit vs\. combo/);
  assert.match(html, /data-the-action="example"[^>]*>Load \$45 example<\/button>/);
  assert.match(html, /data-the-field="calculator"/);
  assert.match(html, /data-the-field="worksheet"/);
  assert.match(html, /id="compare-cost"[\s\S]*id="kit-choices"[\s\S]*Cordless tool buying worksheet/i);
  assert.match(html, /data-link-id=["']cordless-starter-kit["']/i);
  assert.match(html, /have not tested either kit hands-on/i);
  assert.match(html, /not evidence of hands-on testing of a particular model/i);
  assert.match(html, /may limit runtime in higher-demand saw use/i);
  assert.match(html, /powertoolinstitute\.com/i);
  assert.match(html, /cpsc\.gov\/Recalls/i);
  assert.match(
    html,
    /<meta[^>]+\bproperty=["']og:image["'][^>]+home-diy-cordless-power-tools\.webp/i,
  );
  assert.match(
    html,
    /<meta[^>]+\bname=["']twitter:card["'][^>]+\bcontent=["']summary_large_image["']/i,
  );
  assert.match(html, /"@type":"Article"/i);
  assert.match(html, /"@type":"BreadcrumbList"/i);
  assert.match(html, /"@type":"FAQPage"/i);
  assert.doesNotMatch(html, /"@type":"Product"/i);
  assert.doesNotMatch(html, /"@type":"Review"/i);
  assert.match(
    html,
    /<link[^>]+\brel=["']canonical["'][^>]+\bhref=["']https:\/\/www\.trustedhomeessentials\.com\/essential-cordless-power-tools-diyers["']/i,
  );
});

test("llms text exposes the restored cordless power tool guide", async () => {
  const response = await render("/llms.txt");
  const body = await response.text();

  assert.equal(response.status, 200);
  assert.match(
    body,
    /https:\/\/www\.trustedhomeessentials\.com\/essential-cordless-power-tools-diyers/i,
  );
  assert.match(body, /cordless power tool guide was first reviewed August 30, 2026 and updated December 19, 2026/i);
  assert.match(
    body,
    /https:\/\/www\.trustedhomeessentials\.com\/home-maintenance-checklist/i,
  );
  assert.match(body, /home maintenance checklist was published September 1, 2026/i);
  assert.match(
    body,
    /https:\/\/www\.trustedhomeessentials\.com\/pre-service-home-hvac-water-heater-inspection/i,
  );
  assert.match(
    body,
    /pre-service-home-hvac-water-heater-inspection[\s\S]{0,250}Reviewed September 19, 2026/i,
  );
});

test("comments API reports unavailable storage honestly", async () => {
  const response = await render(
    "/api/comments/essential-cordless-power-tools-diyers",
  );
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.deepEqual(body, { error: "Comments are temporarily unavailable." });
});

test("contact page exposes a direct editorial and privacy contact", async () => {
  const response = await render("/contact");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /mailto:trustedessentialsgpt@gmail\.com/);
  assert.match(html, /Privacy requests/);
});

test("mop guide renders an accessible comparison before product details", async () => {
  const response = await render("/guides/hard-floor-mops");
  assert.equal(response.status, 200);
  const html = await response.text();
  const table = html.match(/<table\b[^>]*>[\s\S]*?<\/table>/)?.[0];
  assert.ok(table, "expected a rendered comparison table");
  assert.match(table, /<caption>Four mops and one cleaner refill/);
  assert.equal((table.match(/<th scope="col">/g) ?? []).length, 4);
  assert.equal((table.match(/<th scope="row">/g) ?? []).length, 5);
  assert.doesNotMatch(table, /amazon\.com|link\.amazon/);
});

test("diagnostic sequence and author profile have semantic markup", async () => {
  const method = await render("/diagnostic-method");
  assert.equal(method.status, 200);
  const html = await method.text();
  const steps = html.match(/<ol\b[^>]*aria-label="Diagnostic steps"[^>]*>([\s\S]*?)<\/ol>/)?.[1];
  assert.ok(steps, "expected a rendered ordered list");
  assert.equal((steps.match(/<li>/g) ?? []).length, 8);

  const about = await render("/about");
  assert.equal(about.status, 200);
  const aboutHtml = await about.text();
  assert.match(aboutHtml, /"@type":"ProfilePage"/);
  assert.match(aboutHtml, /"@id":"https:\/\/www\.trustedhomeessentials\.com\/about#jim"/);
  assert.match(aboutHtml, /id="jim"/);
});
