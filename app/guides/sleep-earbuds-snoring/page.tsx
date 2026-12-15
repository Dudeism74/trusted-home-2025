import { guideProducts } from "../../lib/guide-products";
import { pageMetadata } from "../../lib/page-metadata";
import { ResourcePage } from "../../components/resource-page";
import type { AffiliateRecommendation, TroubleshootingResource } from "../../lib/resources";

const route = "/guides/sleep-earbuds-snoring";

const { models, tag } = guideProducts.earbuds;

const specialRecommendation: AffiliateRecommendation = {
  productName: "Soundcore Sleep A30 Special",
  guide: "earbuds",
  amazonAsin: models.sleepA30Special,
  affiliateTag: tag,
  linkId: "sleep-a30-special",
  beforeLink: "",
  label: "Check it out on Amazon (paid link)",
  href: `https://www.amazon.com/dp/${models.sleepA30Special}/ref=nosim?tag=${tag}`,
  afterLink: "",
};

const resource: TroubleshootingResource = {
  slug: route.slice(1),
  reviewedDate: "2026-12-12",
  reviewedDateLabel: "December 12, 2026",
  title: "Still Hear Snoring Through Your Sleep Earbuds? Try These 3 Checks First",
  metaTitle: "Still Hear Snoring Through Sleep Earbuds? 3 Checks",
  metaDescription:
    "Check the seal on your pillow, choose masking audio and place the Sleep A30 case near the person snoring. Compare Soundcore A20, A30 and A30 Special.",
  eyebrow: "Sleep earbud troubleshooting",
  dek: "Soundcore’s setup guidance gives you three things to try before buying another pair.",
  quickAnswer:
    "Check the seal while lying on your side, then try masking audio for snoring. On the Soundcore Sleep A30, the charging case listens for snoring. Keep it within 5 feet (1.5 m) of the person who snores.",
  principle: "Change one thing at a time so you know what actually helped.",
  accent: "cobalt",
  steps: [
    {
      id: "fit",
      title: "Check the fit on your pillow",
      detail:
        "Try the ear tips and wings that came with your earbuds, then lie on your usual side. If one earbud shifts against the pillow, try a different tip or wing on that side. A seal that feels fine sitting up may not hold when you lie down.",
    },
    {
      id: "setting",
      title: "Match the setting to the noise",
      detail:
        "Try a masking sound at a comfortable volume for snoring. Active noise cancellation (ANC) can help reduce a steady fan or traffic hum. On the A30, check the adaptive snore masking setting separately.",
    },
    {
      id: "retest",
      title: "Check where you left the charging case",
      detail:
        "Soundcore recommends placing the Sleep A30 case within 5 feet (1.5 m) of the person snoring. If your nightstand is farther away, try theirs. Keep your ear tips and audio settings the same so you can tell whether moving the case helped. With the Sleep A20, skip this step and compare masking sounds instead.",
    },
  ],
  sections: [
    {
      kicker: "Passive isolation and masking",
      title: "What can the Sleep A20 do?",
      paragraphs: ["The A20 uses its ear tips to block some outside sound and plays masking audio. It does not have active noise cancellation."],
    },
    {
      kicker: "Active cancellation and adaptive masking",
      title: "How does the Sleep A30 detect snoring?",
      paragraphs: ["The A30 adds active noise cancellation for sounds like low-frequency traffic or fan hum. In adaptive snore masking, the case detects snoring and the earbuds play masking audio. That is separate from cancellation."],
    },
    {
      kicker: "Comparing US listings",
      title: "Is the Sleep A30 Special different from the A30?",
      paragraphs: [
        "Soundcore says the two versions it currently sells in the US have the same features and specifications. The name, colors and packaging differ. We’d compare price and return terms before paying extra for the Special.",
        "Jim’s earlier comparison covers the A20 and the original A30. The current US comparison here comes from Soundcore’s documentation. We haven’t tested the A30 and A30 Special side by side.",
      ],
      affiliateRecommendation: specialRecommendation,
    },
  ],
  faq: [
    {
      question: "Does active noise cancellation cancel snoring?",
      answer: "Do not count on ANC alone. Soundcore distinguishes the A30’s ANC from its adaptive snore masking, which plays sound to make snoring less noticeable rather than canceling it.",
    },
  ],
  sources: [
    { label: "Soundcore Sleep A20 product documentation", url: "https://www.soundcore.com/products/sleep-a20-sleeping-earbuds" },
    { label: "Soundcore US specifications for Sleep A30 and A30 Special", url: "https://www.soundcore.com/app/products/d1301-sleep-a30-smart-anc-earbuds-for-sleeping" },
    { label: "Soundcore’s advice on Sleep A30 case placement", url: "https://www.soundcore.com/blogs/sleep/fitnexa-somnipods-3-vs-soundcore-sleep-a30" },
    { label: "Jim’s full Soundcore Sleep A20 vs. A30 comparison", url: "https://medium.com/@trustedhomeessentials/soundcore-a20-vs-a30-the-brutally-honest-review-you-need-before-buying-ankers-sleep-earbuds-1ab58d85032f" },
  ],
  relatedSlugs: [],
};

export const metadata = pageMetadata({
  path: route,
  title: resource.metaTitle,
  description: resource.metaDescription,
  published: "2026-12-05",
  modified: resource.reviewedDate,
});

export default function SleepEarbudsSnoringGuide() {
  return <ResourcePage resource={resource} publishedDate="2026-12-05" />;
}
