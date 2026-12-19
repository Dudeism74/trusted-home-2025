import { products, SITE_URL } from "../lib/products";
import { resources } from "../lib/resources";
import { homeSystemsInspectionResource } from "../lib/home-systems-inspection-resource";
import { ovenIgniterResource } from "../lib/oven-igniter-resource";
import {
  CORDLESS_TOOLS_PUBLISHED_DATE_LABEL,
  CORDLESS_TOOLS_UPDATED_LABEL,
  CORDLESS_TOOLS_SLUG,
  cordlessToolsGuide,
} from "../lib/cordless-tools-guide";
import {
  HOME_MAINTENANCE_PUBLISHED_DATE_LABEL,
  HOME_MAINTENANCE_SLUG,
} from "../lib/home-maintenance-checklist";

export function GET() {
  const curatedResources = [
    ...resources,
    homeSystemsInspectionResource,
    ovenIgniterResource,
  ];
  const indexableProducts = products.filter((product) => product.slug === "dreame-pm20");
  const resourceLines = curatedResources
    .map(
      (resource) =>
        `### ${resource.title}\n${SITE_URL}/${resource.slug}\n${resource.metaDescription}` +
        (resource.reviewedDateLabel ? `\nReviewed ${resource.reviewedDateLabel}.` : ""),
    )
    .join("\n\n");

  const guideLines = indexableProducts
    .map(
      (product) =>
        `### ${product.name}\n${SITE_URL}/guides/${product.slug}\n${product.metaDescription}` +
        (product.reviewedDateLabel ? `\nReviewed ${product.reviewedDateLabel}.` : ""),
    )
    .join("\n\n");

  const cordlessToolsLine =
    "### " +
    cordlessToolsGuide.title +
    "\n" +
    SITE_URL +
    "/" +
    CORDLESS_TOOLS_SLUG +
    "\n" +
    cordlessToolsGuide.metaDescription;

  const homeMaintenanceLine =
    "### Home Maintenance Checklist by Month\n" +
    SITE_URL +
    "/" +
    HOME_MAINTENANCE_SLUG +
    "\nA free, printable month-by-month checklist for home safety, HVAC, moisture, plumbing, appliances, drainage, and seasonal preparation.";

  const body = `# Trusted Home Essentials

Trusted Home Essentials publishes practical home troubleshooting, maintenance guidance, and source-backed product analysis. The editorial approach is to diagnose the problem before recommending replacement.

## Editorial method

Troubleshooting starts with the symptom and separates plausible failure modes before parts or equipment are recommended.

Authoritative and primary sources anchor factual claims. Technical reasoning and calculations are identified as interpretation rather than measured results.

Product guides clearly state when no hands on testing was completed.

Safety instructions, manufacturer guidance, and applicable codes take priority over general troubleshooting guidance.

Affiliate disclosure: As an Amazon Associate, I earn from qualifying purchases. Affiliate relationships do not decide whether repair or replacement is recommended.

Troubleshooting method: ${SITE_URL}/diagnostic-method
Troubleshooting hub: ${SITE_URL}/troubleshooting
Editorial policy: ${SITE_URL}/editorial-policy
About the editor: ${SITE_URL}/about
Affiliate disclosure: ${SITE_URL}/affiliate-disclosure

## Troubleshooting and maintenance resources

${homeMaintenanceLine}

### Personalized home maintenance calendar
${SITE_URL}/home-maintenance-calendar
Build a free 12-month plan for a U.S. home based on climate, equipment and who handles repairs. Edit tasks and dates, then download an iCalendar (.ics) file. No signup required. Some tasks link back to optional tool recommendations.

${resourceLines}

## Product buying guides

### What’s the best vacuum for long human hair?
${SITE_URL}/guides/best-vacuum-for-long-hair
Compare the Shark Vertex HZ2002 for mixed floors, Kenmore Intuition BU4050 for carpet and BISSELL Zing 2156A for hard floors. Choose by floor type, hair wrap and brush roll access.

### What’s the best mop for laminate floors?
${SITE_URL}/guides/hard-floor-mops
Learn how to use the Bona Premium Microfiber Floor Mop without a bucket. Compare MEXERRIS, BISSELL SpinWave and Swiffer PowerMop, estimate disposable pad use and see when a Black Diamond cleaner refill may be enough.

### Still hear snoring through sleep earbuds?
${SITE_URL}/guides/sleep-earbuds-snoring
Check fit and sound settings first, then compare Soundcore Sleep A20, A30 and A30 Special.

### Outdoor security cameras without a subscription
${SITE_URL}/guides/outdoor-security-cameras-without-subscription
Compare aosu 3K 5MP solar event recording, Tapo C325WB plug-in local recording and Reolink RLC-810A wired PoE. Includes storage, shade, Wi-Fi, hardware revision and continuous-recording limitations. Specifications checked October 25, 2026; no hands-on testing claimed.

${cordlessToolsLine}

${guideLines}

The cordless power tool guide was first reviewed ${CORDLESS_TOOLS_PUBLISHED_DATE_LABEL} and updated ${CORDLESS_TOOLS_UPDATED_LABEL}.
The home maintenance checklist was published ${HOME_MAINTENANCE_PUBLISHED_DATE_LABEL}.
`;

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
