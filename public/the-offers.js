// The two standalone HTML guides do not mount the React offer component.
(() => {
  const guide = document.currentScript?.dataset.guide;
  if (guide !== "cameras" && guide !== "workbench") return;

  function enhance(link, offers) {
    const { amazonAsin: asin, affiliateTag: tag, linkId } = link.dataset;
    const offer = offers?.[asin];
    if (!offer || !tag || !/^[A-Z0-9]{10}$/.test(asin)) return;
    const url = new URL(offer.href);
    const photo = new URL(offer.image);
    if (![url, photo].every(u => u.protocol === "https:" && !u.port && !u.username && !u.password)) return;
    if (!["www.amazon.com", "amazon.com"].includes(url.hostname) ||
        !new RegExp("^/(?:[A-Za-z0-9_-]+/)?(?:dp|gp/product)/" + asin + "(?:/|$)").test(url.pathname) ||
        url.searchParams.getAll("tag").length !== 1 || url.searchParams.get("tag") !== tag) return;
    if (!["m.media-amazon.com", "images-na.ssl-images-amazon.com", "images.amazon.com"].includes(photo.hostname) ||
        !photo.pathname.startsWith("/images/I/")) return;

    // Keep table cells, citations and repeated links compact.
    if (guide === "cameras" && !/^camera-model-(aosu|tapo|reolink)$/.test(linkId)) {
      link.href = offer.href;
      return;
    }
    const image = new Image();
    image.alt = "";
    image.width = image.height = 500;
    image.decoding = "async";
    image.fetchPriority = "low";
    image.dataset.amazonPhoto = "true";
    image.onload = () => {
      link.href = offer.href;
      link.classList.add("the-offer-" + guide);
      link.prepend(image);
    };
    // Until load succeeds, the original tagged text link stays intact.
    image.src = offer.image;
  }

  async function populate() {
    const response = await fetch("/api/guide-products/" + guide, {
      cache: "no-store", signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return;
    const offers = await response.json();
    for (const link of document.querySelectorAll("a[data-amazon-asin]")) {
      try { enhance(link, offers); } catch { /* An invalid item cannot affect other products. */ }
    }
  }

  populate().catch(() => { /* Keep all server-rendered links on failure. */ });
})();
