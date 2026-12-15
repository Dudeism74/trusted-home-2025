import type { Offers, Selection } from "./guide-products";

const marketplace = "www.amazon.com";
const photoHosts = new Set(["m.media-amazon.com", "images-na.ssl-images-amazon.com", "images.amazon.com"]);
const hour = 3600_000;

type Picture = { large?: { url?: string }; medium?: { url?: string }; small?: { url?: string } };

type Item = {
  asin?: string;
  detailPageURL?: string;
  images?: { primary?: Picture; variants?: Picture[] };
};

// Keep the complete partner URL returned by Amazon. Drop partial and mismatched records.
export function selectOffers(selection: Selection, items: Item[]): Offers {
  const offers: Offers = {};
  const expected = new Set<string>(Object.values(selection.models));
  for (const item of items) {
    const asin = item?.asin;
    const primary = item?.images?.primary;
    const image = primary?.large?.url || primary?.medium?.url ||
      primary?.small?.url || item?.images?.variants?.[0]?.large?.url;
    const href = item?.detailPageURL;
    if (!asin || !expected.has(asin) || typeof image !== "string" || typeof href !== "string") continue;
    try {
      const photo = new URL(image);
      const link = new URL(href);
      if ([photo, link].some(url => url.protocol !== "https:" || url.username || url.password || url.port)) continue;
      if (!photoHosts.has(photo.hostname) || !photo.pathname.startsWith("/images/I/")) continue;
      if (link.hostname !== marketplace && link.hostname !== "amazon.com") continue;
      if (link.searchParams.getAll("tag").length !== 1 || link.searchParams.get("tag") !== selection.tag) continue;
      if (!new RegExp("^/(?:[A-Za-z0-9_-]+/)?(?:dp|gp/product)/" + asin + "(?:/|$)").test(link.pathname)) continue;
      offers[asin] = { image, href };
    } catch {
      // A bad record cannot take away another product's link.
    }
  }
  return offers;
}

type CacheEntry = { offers: Offers; expires: number };
type Access = { token: string; expires: number };
type Dependencies = {
  request?: typeof fetch;
  clock?: () => number;
  pause?: (ms: number) => Promise<void>;
  warn?: (stage: string, status: number) => void;
};

// Per warm instance, plus bounded CDN caching in the GET route. Never cache image bytes.
export function createCatalog({
  request = fetch,
  clock = Date.now,
  pause = ms => new Promise(resolve => setTimeout(resolve, ms)),
  warn = (stage, status) => console.warn("Amazon guide photos unavailable", { stage, status }),
}: Dependencies = {}) {
  let access: Access | undefined;
  let nextCall = 0;
  let throttles = 0;
  let backoffUntil = 0;
  let queue = Promise.resolve();
  const cache = new Map<string, CacheEntry>();
  const pending = new Map<string, Promise<CacheEntry>>();

  async function post(url: string, data: object, token?: string) {
    return request(url, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(4500),
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token, "x-marketplace": marketplace } : {}),
      },
      body: JSON.stringify(data),
    });
  }

  function unavailable(stage: string, status: number): CacheEntry {
    warn(stage, status);
    if (status === 401) access = undefined;
    if (status === 429) {
      // The next visit after the cooldown retries. Never loop on a throttled request.
      backoffUntil = clock() + Math.min(900, 60 * 2 ** Math.min(throttles++, 4)) * 1000;
      return { offers: {}, expires: backoffUntil };
    }
    return { offers: {}, expires: clock() + (status === 403 ? 300_000 : 60_000) };
  }

  async function refresh(selection: Selection): Promise<CacheEntry> {
    if (clock() < backoffUntil) return { offers: {}, expires: backoffUntil };
    const id = process.env.AMAZON_CREATORS_CREDENTIAL_ID;
    const secret = process.env.AMAZON_CREATORS_CREDENTIAL_SECRET;
    if (!id || !secret) return { offers: {}, expires: clock() + 60_000 };
    const started = clock();
    let stage = "token";
    try {
      // North America, Creators API credentials v3.1.
      if (!access || access.expires <= clock()) {
        const auth = await post("https://api.amazon.com/auth/o2/token", {
          grant_type: "client_credentials", client_id: id, client_secret: secret,
          scope: "creatorsapi::default",
        });
        if (!auth.ok) return unavailable(stage, auth.status);
        const credentials = await auth.json();
        if (typeof credentials?.access_token !== "string" || !credentials.access_token) {
          return unavailable(stage, auth.status);
        }
        const lifetime = Math.min(3600, Number(credentials.expires_in) || 3600);
        access = { token: credentials.access_token, expires: clock() + (lifetime - 60) * 1000 };
      }
      stage = "getItems";
      const token = access.token;
      const requested = Object.values(selection.models) as string[];
      async function getItems(itemIds: string[], additionalImages = false) {
        const wait = nextCall - clock();
        if (wait > 0) await pause(wait);
        nextCall = clock() + 1100;
        return post("https://creatorsapi.amazon/catalog/v1/getItems", {
          itemIds,
          itemIdType: "ASIN",
          marketplace,
          partnerTag: selection.tag,
          resources: additionalImages
            ? ["images.primary.large", "images.primary.medium", "images.primary.small", "images.variants.large"]
            : ["images.primary.large", "images.primary.medium"],
        }, token);
      }
      const response = await getItems(requested);
      if (!response.ok) return unavailable(stage, response.status);
      const items = (await response.json())?.itemsResult?.items;
      const offers = selectOffers(selection, Array.isArray(items) ? items : []);
      if (!Object.keys(offers).length) return unavailable("no-matching-images", 200);
      throttles = 0;

      // A successful batch can omit an item. Ask once for just the missing IDs,
      // respecting the same rate limit. Never discard or replace a good record.
      const missing = requested.filter(asin => !offers[asin]);
      if (missing.length && clock() - started < 5000) {
        try {
          const extra = await getItems(missing, true);
          if (extra.ok) {
            const result = await extra.json();
            const records = result?.itemsResult?.items;
            const found = selectOffers(selection, Array.isArray(records) ? records : []);
            for (const asin of missing) {
              if (found[asin]) {
                offers[asin] = found[asin];
                continue;
              }
              // Only log approved IDs and a short reason. Never log raw API data or tokens.
              const record = Array.isArray(records) && records.find(r => r?.asin === asin);
              const code = result?.errors?.[0]?.code;
              const reason = !record
                ? (["ItemNotFound", "ItemNotAccessible", "InvalidParameterValue"].includes(code) ? code : "missing")
                : !record.images?.primary && !record.images?.variants?.length ? "no-photo"
                : !record.detailPageURL ? "no-url" : "invalid-offer";
              warn("catalog-" + asin + "-" + reason, extra.status);
            }
          } else {
            unavailable("partial-batch", extra.status);
          }
        } catch {
          warn("partial-batch", 0);
        }
      }
      // One read-only model check for the editorial team. Never display a search result.
      if (selection.tag === "thebenchtools-20" && !offers.B00002X2GQ &&
          clock() >= backoffUntil && clock() - started < 4100) {
        try {
          const wait = nextCall - clock();
          if (wait > 0) await pause(wait);
          nextCall = clock() + 1100;
          const response = await post("https://creatorsapi.amazon/catalog/v1/searchItems", {
            marketplace, partnerTag: selection.tag, keywords: "Stanley PowerLock 33-425 25 foot",
            resources: ["itemInfo.title", "itemInfo.byLineInfo", "itemInfo.manufactureInfo", "itemInfo.externalIds", "images.primary.large"],
          }, token);
          if (response.ok) {
            const candidates = (await response.json())?.searchResult?.items;
            const ids = [];
            for (const row of Array.isArray(candidates) ? candidates : []) {
              const info = row?.itemInfo;
              const title = String(info?.title?.displayValue ?? "");
              const model = String(info?.manufactureInfo?.model?.displayValue ?? "");
              const part = String(info?.manufactureInfo?.itemPartNumber?.displayValue ?? "");
              const brand = String(info?.byLineInfo?.brand?.displayValue ?? "");
              const upc = info?.externalIds?.upCs?.displayValues ?? info?.externalIds?.upcs?.displayValues;
              if (!/^[A-Z0-9]{10}$/.test(row?.asin)) continue;
              const flags = [
                /stanley/i.test(brand || title) && "brand",
                /33-?425(?![a-z0-9])/i.test(title) && "title",
                /^33-?425$/i.test(model) && "model",
                /^33-?425$/i.test(part) && "part",
                Array.isArray(upc) && upc.includes("076174334258") && "upc",
                /25/.test(title) && "25",
                /(?:pack of [2-9]|[2-9][ -]?pack|bundle|lot of)/i.test(title) && "bundle",
                row?.images?.primary?.large?.url && "image",
              ].filter(Boolean);
              ids.push(row.asin + ":" + flags.join("."));
            }
            warn("model-check-33425-" + ids.join(","), response.status);
          } else unavailable("model-check", response.status);
        } catch { warn("model-check", 0); }
      }
      const complete = requested.every(asin => offers[asin]);
      if (!complete && clock() - started >= 5000) warn("incomplete-catalog", 200);
      return { offers, expires: started + (complete ? 6 * hour : 10 * 60_000) };
    } catch {
      return unavailable(stage, 0);
    }
  }

  return function getOffers(selection: Selection): Promise<CacheEntry> {
    const key = [selection.tag, ...Object.values(selection.models)].join(":");
    const cached = cache.get(key);
    if (cached && cached.expires > clock()) return Promise.resolve(cached);
    cache.delete(key);
    const running = pending.get(key);
    if (running) return running;
    // Serialize catalog batches so simultaneous guide visits share one token and rate limit.
    const job = queue.then(() => refresh(selection)).then(entry => {
      cache.set(key, entry);
      return entry;
    }).finally(() => pending.delete(key));
    pending.set(key, job);
    queue = job.then(() => {}, () => {});
    return job;
  };
}
