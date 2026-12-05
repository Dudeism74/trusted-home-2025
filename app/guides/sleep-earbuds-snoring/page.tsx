import type { Metadata } from "next";
import { ResourcePage } from "../../components/resource-page";
import type { AffiliateRecommendation, TroubleshootingResource } from "../../lib/resources";

const route = "/guides/sleep-earbuds-snoring";

// SiteStripe short link generated with the dedicated guide tracking ID.
const specialLink = "https://link.amazon/B0eCDlzVn";

const specialRecommendation: AffiliateRecommendation = {
  beforeLink: "Soundcore Sleep A30 Special:",
  label: "Check it out on Amazon",
  href: specialLink,
  afterLink: "",
};

const resource: TroubleshootingResource = {
  slug: route.slice(1),
  reviewedDate: "2026-12-05",
  reviewedDateLabel: "December 5, 2026",
  title: "Still Hear Snoring Through Your Sleep Earbuds? Try These 3 Checks First",
  metaTitle: "Still Hear Snoring Through Sleep Earbuds? 3 Checks",
  metaDescription:
    "Check the fit on your pillow, match the setting to the noise, and isolate one change at a time. Includes Soundcore Sleep A20 and A30 examples.",
  eyebrow: "Sleep earbud troubleshooting",
  dek: "Check the seal and the setting before spending money on another pair.",
  quickAnswer:
    "Try the ear tips and wings while lying on your side. Then check whether the problem is a steady sound, such as a fan, or irregular snoring. Noise cancellation and sound masking do different jobs.",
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
        "Use masking audio for snoring. If the sound that bothers you is a steady fan or traffic hum, active noise cancellation may help on a model that supports it. Turning on noise cancellation is not the same as enabling adaptive snore masking.",
    },
    {
      id: "retest",
      title: "Change one thing at a time",
      detail:
        "Try a better fit first, then a masking sound at a comfortable volume. If the earbuds you already own work after you improve the seal, keep them. If a steady hum still gets through, that is a better reason to consider active noise cancellation.",
    },
  ],
  sections: [
    {
      kicker: "Passive isolation and masking",
      title: "Sleep A20: start with the seal",
      paragraphs: ["The A20 uses its ear tips to block some outside sound and plays masking audio. It does not have active noise cancellation."],
    },
    {
      kicker: "Active cancellation and adaptive masking",
      title: "Sleep A30: two settings for different jobs",
      paragraphs: ["The A30 adds active noise cancellation for sounds like low-frequency traffic or fan hum. In adaptive snore masking, the case detects snoring and the earbuds play masking audio. That is separate from cancellation."],
    },
    {
      kicker: "If the original A30 is out of stock",
      title: "Consider the Sleep A30 Special",
      paragraphs: ["The Sleep A30 Special is a separate model that also has active noise cancellation and adaptive snore masking. Do not treat an A30 Special listing as the original A30 reviewed in the comparison below."],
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
    { label: "Soundcore Sleep A30 product documentation", url: "https://www.soundcore.com/app/products/d1301-sleep-a30-smart-anc-earbuds-for-sleeping" },
    { label: "Jim’s full Soundcore Sleep A20 vs. A30 comparison", url: "https://medium.com/@trustedhomeessentials/soundcore-a20-vs-a30-the-brutally-honest-review-you-need-before-buying-ankers-sleep-earbuds-1ab58d85032f" },
  ],
  relatedSlugs: [],
};

export const metadata: Metadata = {
  title: resource.metaTitle,
  description: resource.metaDescription,
  alternates: { canonical: route },
};

export default function SleepEarbudsSnoringGuide() {
  return <ResourcePage resource={resource} publishedDate="2026-12-05" />;
}
