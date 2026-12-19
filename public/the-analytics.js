// Loaded once in the app layout and in each standalone HTML guide.
(function () {
  "use strict";

  const qaKey = "the-qa-session-v1";
  const qaRequested = new URLSearchParams(window.location.search).get("qa") === "1";
  let qa = qaRequested || window.__trustedEssentialsQa === true;
  try {
    if (qaRequested) window.sessionStorage.setItem(qaKey, "1");
    qa = qa || window.sessionStorage.getItem(qaKey) === "1";
  } catch {
    // An explicit QA visit stays untracked even if storage is unavailable.
  }
  window.__trustedEssentialsQa = qa;
  if (qa || window.__theAnalyticsInstalled) return;
  window.__theAnalyticsInstalled = true;

  const measurementId = "G-C48XPCKD7E";
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    send_page_view: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  function record(name, fields) {
    window.gtag("event", name, {
      ...fields,
      page_location: window.location.href,
      page_path: window.location.pathname,
      transport_type: "beacon",
    });
  }

  // Preserve the publisher's link ID. Repeated links can have different positions.
  function placementId(link) {
    const explicit = link.dataset.placementId?.trim();
    if (explicit) return explicit;
    const id = link.dataset.linkId?.trim();
    const base = id || link.dataset.amazonAsin?.trim() || "amazon";
    const matches = Array.from(document.querySelectorAll("a[href]")).filter((item) =>
      id ? item.dataset.linkId?.trim() === id : item.href === link.href
    );
    return matches.length > 1 ? base + "-" + (matches.indexOf(link) + 1) : base;
  }

  function measureAmazonAffiliateClick(link, photo) {

    let url;
    try {
      url = new URL(link.href);
    } catch {
      return;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") return;
    const host = url.hostname;
    if (
      host !== "link.amazon" &&
      host !== "amzn.to" &&
      host !== "amazon.com" &&
      !host.endsWith(".amazon.com")
    ) return;

    const details = {
      link_url: url.href,
      link_domain: host,
      link_text: link.textContent?.trim().slice(0, 120) || "Amazon link",
      placement_id: placementId(link) + (photo ? "-photo" : ""),
    };
    // Use explicit labels only. A short URL cannot establish an ASIN or a tag.
    const fields = {
      productName: "product_name",
      amazonAsin: "amazon_asin",
      affiliateTag: "affiliate_tag",
      campaignId: "campaign_id",
      linkId: "link_id",
    };
    for (const [key, field] of Object.entries(fields)) {
      const value = link.dataset[key]?.trim();
      if (value) details[field] = value;
    }
    record("amazon_affiliate_click", details);
  }

  // Only developer-authored tool IDs and known actions. Never read input values,
  // selected options, clipboard content, or worksheet text.
  const used = new Set();
  const actions = new Map([
    ["print", "tool_print"],
    ["download_pdf", "checklist_pdf_click"],
    ["calendar_download", "calendar_download"],
    ["calendar_save", "calendar_save_click"],
    ["calendar_text", "calendar_text_download"],
    ["share", "tool_share"],
    ["copy_link", "tool_copy_link"],
  ]);
  function recordOnce(name, tool) {
    const key = window.location.pathname + ":" + tool + ":" + name;
    if (used.has(key)) return;
    used.add(key);
    record(name, { tool_id: tool });
  }

  function measureTool(target, eventType) {
    const container = target.closest("[data-the-tool]");
    const tool = container?.dataset.theTool;
    if (!tool || !/^[a-z0-9-]{1,64}$/.test(tool)) return;
    if (eventType === "click") {
      const control = target.closest("button, [data-the-action]");
      if (!control || control.disabled) return;
      const action = control.dataset.theAction;
      if (action) {
        if (actions.has(action)) record(actions.get(action), { tool_id: tool });
        // Keep the historical checklist event available for existing reports.
        if (action === "print" && tool === "home-maintenance-checklist") {
          record("print_home_maintenance_checklist", {
            event_category: "engagement",
            event_label: tool,
          });
        }
        return;
      }
    } else if (!target.matches("input, select, textarea")) return;
    recordOnce("tool_use", tool);
    if (eventType === "click") return;
    const field = target.dataset?.theField;
    if (field === "worksheet") recordOnce("worksheet_edit", tool);
    // A committed edit with a valid result. Examples, unit switches and
    // worksheet fields must not count as completed calculations.
    if (field === "calculator" && eventType === "change" && container.dataset.theResult === "ready") {
      recordOnce("calculator_result", tool);
    }
  }

  function onInteraction(event) {
    if (window.__trustedEssentialsQa || !(event.target instanceof Element)) return;
    const isClick = event.type === "click";
    if (isClick) {
      const link = event.target.closest("a[href]");
      if (link && !link.dataset.theAction) {
        return measureAmazonAffiliateClick(link, event.target.dataset?.amazonPhoto === "true");
      }
    }
    measureTool(event.target, event.type);
  }
  for (const type of ["click", "input", "change"]) {
    document.addEventListener(type, onInteraction, true);
  }

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
  script.dataset.theAnalytics = "google-analytics";
  document.head.appendChild(script);
})();
