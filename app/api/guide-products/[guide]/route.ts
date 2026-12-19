import { createCatalog } from "../../../lib/creators-catalog";
import { calendarProducts, guideProducts, type Guide } from "../../../lib/guide-products";

export const dynamic = "force-dynamic";
const getOffers = createCatalog();
const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

function isGuide(value: string): value is Guide {
  return value === "calendar" || Object.prototype.hasOwnProperty.call(guideProducts, value);
}

export async function GET(request: Request, context: { params: Promise<{ guide: string }> }) {
  const { guide } = await context.params;
  // No user-supplied ASINs, tags or query variants.
  if (!isGuide(guide) || new URL(request.url).search) {
    return Response.json({}, { status: 404, headers });
  }
  const { offers, expires } = await getOffers(guide === "calendar"
    ? Object.values(calendarProducts) : guideProducts[guide]);
  const seconds = Math.max(0, Math.floor((expires - Date.now()) / 1000));
  return Response.json(offers, {
    headers: { ...headers, "Vercel-CDN-Cache-Control": "public, max-age=" + seconds },
  });
}
