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

  function measureAmazonAffiliateClick(event) {
    if (window.__trustedEssentialsQa || !(event.target instanceof Element)) return;
    const link = event.target.closest("a[href]");
    if (!link) return;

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
      page_location: window.location.href,
      page_path: window.location.pathname + window.location.search,
      transport_type: "beacon",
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
    window.gtag("event", "amazon_affiliate_click", details);
  }
  document.addEventListener("click", measureAmazonAffiliateClick, true);

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
  script.dataset.theAnalytics = "google-analytics";
  document.head.appendChild(script);
})();
