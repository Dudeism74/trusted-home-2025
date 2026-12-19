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

  // Only opt-in, fixed-category values on the current planner can qualify.
  // Nothing is carried over to other pages or inferred from a reminder URL.
  const calendarProducts = new Map([
    ["humidity", "B01H1R0K68"], ["alarm", "B000JOK11K"], ["dryer", "B06XTP3XD2"],
    ["temperature", "B000095RC8"], ["film", "B00002NCJI"],
  ]);
  const calendarKeys = [...calendarProducts.keys()];
  const plannerHistory = new WeakMap();
  function calendarFields(root) {
    if (!root?.isConnected || window.__trustedEssentialsQa ||
        window.location.pathname !== "/home-maintenance-calendar" ||
        root.dataset.theTool !== "home-maintenance-calendar") return;
    const { calendarProfile: profile, calendarState: state, calendarOffers: offers } = root.dataset;
    if (!/^(house|condo|rent)-(cold|mild|humid)-[01]{16}$/.test(profile) ||
        !["default", "edited"].includes(state) || !/^p[01]{5}$/.test(offers)) return;
    return { calendar_profile: profile, calendar_state: state, calendar_offers: offers };
  }

  function calendarProduct(link, fields) {
    const product = /^calendar-planner-(humidity|alarm|dryer|temperature|film)$/.exec(link?.dataset.placementId)?.[1];
    if (product && calendarProducts.get(product) === link.dataset.amazonAsin &&
        fields.calendar_offers[1 + calendarKeys.indexOf(product)] === "1") return product;
  }

  // A click also proves an exposure, even if it beat IntersectionObserver.
  // Record each step once per combination and product for this mounted plan.
  function calendarSteps(root, fields, product, clicked = false) {
    let seen = plannerHistory.get(root);
    if (!seen) plannerHistory.set(root, seen = new Set());
    function once(name, values) {
      const key = [name, values.calendar_profile, values.calendar_state, values.calendar_offers, values.calendar_product].join(":");
      if (seen.has(key)) return;
      seen.add(key);
      record(name, values);
    }
    once("calendar_plan_view", fields);
    if (!product) return;
    const item = { ...fields, calendar_product: product };
    once("calendar_product_view", item);
    if (clicked) once("calendar_product_choice", item);
    return item;
  }

  window.__theObserveCalendar = (root) => {
    const initial = calendarFields(root);
    if (!initial || !window.IntersectionObserver) return;
    const preview = root.querySelector('section[aria-labelledby="preview"]');
    const cards = root.querySelectorAll("#suggested-products article");
    let observer;
    function update() {
      observer?.disconnect();
      observer = undefined;
      if (document.hidden) return;
      const current = new window.IntersectionObserver(entries => {
        const fields = calendarFields(root);
        if (!fields || observer !== current || document.hidden ||
            fields.calendar_profile !== initial.calendar_profile ||
            fields.calendar_state !== initial.calendar_state ||
            fields.calendar_offers !== initial.calendar_offers) return;
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.01 || !root.contains(entry.target)) continue;
          if (entry.target === preview) calendarSteps(root, fields);
          else {
            const product = calendarProduct(entry.target.querySelector("a[data-placement-id]"), fields);
            if (product) calendarSteps(root, fields, product);
          }
        }
      }, { threshold: 0.01 });
      observer = current;
      if (preview) current.observe(preview);
      for (const card of cards) current.observe(card);
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      observer?.disconnect();
      observer = undefined;
    };
  };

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
    const root = link.closest?.("[data-the-tool]");
    const profile = calendarFields(root);
    const product = profile && calendarProduct(link, profile);
    if (product) Object.assign(details, calendarSteps(root, profile, product, true));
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
    if (target.dataset?.theField === "calendar-consent") return;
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
