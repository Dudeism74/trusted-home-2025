import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { JsonLd } from "../components/json-ld";
import { NewsletterForm } from "../components/newsletter-form";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import {
  CORDLESS_TOOLS_SLUG,
  cordlessToolsGuide,
} from "../lib/cordless-tools-guide";
import { products, SITE_NAME, SITE_URL } from "../lib/products";

const publicProducts = products.filter((product) => product.slug === "dreame-pm20");

const categoryGuide = {
  name: cordlessToolsGuide.title,
  url: "/" + CORDLESS_TOOLS_SLUG,
  image: cordlessToolsGuide.image,
  alt: cordlessToolsGuide.imageAlt,
  category: "Home tool systems",
  quickAnswer: cordlessToolsGuide.quickAnswer,
  bestFor:
    "Homeowners choosing a first cordless platform or deciding which tool a real project justifies next.",
  skipIf:
    "You need a hands-on review of one exact model rather than a source-backed category and buying-order guide.",
};

export const metadata: Metadata = {
  title: "Home Product Buying Guides",
  description:
    "Browse the current Trusted Home Essentials buying guides that add original decision frameworks, calculations, and practical fit checks to sourced product information.",
  alternates: { canonical: "/guides" },
  openGraph: {
    type: "website",
    title: "Home Product Buying Guides",
    description:
      "Practical product guides built around fit, facts, limitations, and useful buying checks.",
    url: "/guides",
  },
};

export default function GuidesIndex() {
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Trusted Home Essentials Buying Guides",
    description:
      "Practical product buying guides with sourced specifications, fit checks, and clearly stated tradeoffs.",
    url: `${SITE_URL}/guides`,
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: [
        { name: "What’s the best vacuum for long human hair?", url: SITE_URL + "/guides/best-vacuum-for-long-hair" },
        { name: "What’s the best mop for laminate floors?", url: SITE_URL + "/guides/hard-floor-mops" },
        { name: "Still hear snoring through sleep earbuds?", url: SITE_URL + "/guides/sleep-earbuds-snoring" },
        {
          name: "Outdoor security cameras without a subscription",
          url: SITE_URL + "/guides/outdoor-security-cameras-without-subscription",
        },
        { name: categoryGuide.name, url: SITE_URL + categoryGuide.url },
        ...publicProducts.map((product) => ({
          name: product.name,
          url: SITE_URL + "/guides/" + product.slug,
        })),
      ].map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: item.url,
      })),
    },
  };

  return (
    <main>
      <JsonLd data={collectionSchema} />
      <SiteHeader />

      <section className="guide-index-hero">
        <div>
          <p className="eyebrow">Buying guide library</p>
          <h1>Home buying guides by task</h1>
          <p className="guide-index-lede">
            Choose a vacuum for long hair, find a camera without a monthly fee or
            compare the cost of a cordless tool kit. If something in the house
            stopped working, start with the{" "}
            <Link
              href="/troubleshooting"
              style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}
            >
              home troubleshooting library
            </Link>{" "}
            before shopping for a replacement.
          </p>
        </div>
        <aside className="answer-card" aria-label="How to use these guides">
          <p className="answer-label">How to use this library</p>
          <p className="answer-title">
            Choose the job first, then use the fit and skip sections to narrow the
            decision.
          </p>
          <div className="answer-rule" />
          <p>
            Product claims are traced to current sources. Editorial conclusions
            are labeled, and hands-on testing is never implied when it did not
            happen.
          </p>
        </aside>
      </section>

      <div className="disclosure" role="note">
        <strong>Affiliate disclosure:</strong> As an Amazon Associate, I earn from
        qualifying purchases. This does not change the price you pay.
      </div>

      <section className="guide-directory" aria-labelledby="all-guides">
        <header className="guide-directory-heading">
          <div>
            <p className="eyebrow">All current guides</p>
            <h2 id="all-guides">Find the product that matches the job.</h2>
          </div>
          <p>
            Comparing two listings? Try the{" "}
            <Link href="/essential-cordless-power-tools-diyers#compare-cost" style={{textDecoration: "underline"}}>tool kit cost calculator</Link>
            {" "}or check a purifier with the{" "}
            <Link href="/air-purifier-cadr-room-size-guide#room-calculator" style={{textDecoration: "underline"}}>room size calculator</Link>.
          </p>
        </header>

        <div className="guide-directory-list">
          <article className="guide-directory-card" style={{ gridTemplateColumns: "1fr" }}>
            <div className="guide-directory-content">
              <p className="product-category">Floor care</p>
              <h2><Link href="/guides/best-vacuum-for-long-hair">What’s the best vacuum for long human hair?</Link></h2>
              <p className="product-answer">
                Choose a vacuum for carpet, hard floors or a mix. See which Shark roller
                comes out for cleaning and when a canister under $200 can save you
                the trouble of untangling a brush.
              </p>
            </div>
          </article>
          <article className="guide-directory-card" style={{ gridTemplateColumns: "1fr" }}>
            <div className="guide-directory-content">
              <p className="product-category">Floor care</p>
              <h2><Link href="/guides/hard-floor-mops">What’s the best mop for laminate floors?</Link></h2>
              <p className="product-answer">
                See why we’d choose a Bona flat mop for everyday dust and footprints,
                how to use it without a bucket and when a spray or spin mop makes sense.
                Estimate how many disposable pads you’d use in a year.
              </p>
            </div>
          </article>
          <article className="guide-directory-card" style={{ gridTemplateColumns: "1fr" }}>
            <div className="guide-directory-content">
              <p className="product-category">Bedroom comfort</p>
              <h2><Link href="/guides/sleep-earbuds-snoring">Still hear snoring through sleep earbuds?</Link></h2>
              <p className="product-answer">Check the seal and sound settings before swapping earbuds. See what the Sleep A20, original A30, and A30 Special actually do differently.</p>
            </div>
          </article>
          <article className="guide-directory-card" style={{ gridTemplateColumns: "1fr" }}>
            <div className="guide-directory-content">
              <p className="product-category">Outdoor home security</p>
              <h2>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- This route serves a standalone HTML document. */}
                <a href="/guides/outdoor-security-cameras-without-subscription">
                  Outdoor security cameras without a subscription
                </a>
              </h2>
              <p className="product-answer">
                Compare the aosu 3K 5MP solar camera with Tapo C325WB and Reolink RLC-810A.
                Choose between motion clips and continuous recording, then check power,
                storage, sunlight and network requirements before buying.
              </p>
              <dl>
                <div>
                  <dt>Best fit</dt>
                  <dd>Homeowners choosing local recording without a required monthly plan.</dd>
                </div>
                <div>
                  <dt>Skip if</dt>
                  <dd>You need hands-on image-quality tests or a professionally monitored alarm service.</dd>
                </div>
              </dl>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- This route serves a standalone HTML document. */}
              <a className="button button-primary" href="/guides/outdoor-security-cameras-without-subscription">
                Compare subscription-free cameras
              </a>
            </div>
          </article>

          <article className="guide-directory-card coral category-guide-card">
            <Link
              className="guide-directory-image"
              href={categoryGuide.url}
              aria-label={"Read " + categoryGuide.name}
            >
              <span aria-hidden="true">01</span>
              <Image
                src={categoryGuide.image}
                alt={categoryGuide.alt}
                width={1536}
                height={1024}
                sizes="(max-width: 760px) 92vw, 38vw"
                unoptimized
              />
            </Link>
            <div className="guide-directory-content">
              <p className="product-category">{categoryGuide.category}</p>
              <h2>
                <Link href={categoryGuide.url}>{categoryGuide.name}</Link>
              </h2>
              <p className="product-answer">{categoryGuide.quickAnswer}</p>
              <dl>
                <div>
                  <dt>Best fit</dt>
                  <dd>{categoryGuide.bestFor}</dd>
                </div>
                <div>
                  <dt>Skip if</dt>
                  <dd>{categoryGuide.skipIf}</dd>
                </div>
              </dl>
              <Link className="button button-primary" href={categoryGuide.url}>
                Choose the first five tools
              </Link>
            </div>
          </article>

          {publicProducts.map((product, index) => (
            <article
              className={`guide-directory-card ${product.accent}`}
              key={product.slug}
            >
              <Link
                className="guide-directory-image"
                href={`/guides/${product.slug}`}
                aria-label={`Read the ${product.name} buying guide`}
              >
                <span aria-hidden="true">
                  {String(index + 2).padStart(2, "0")}
                </span>
                <Image
                  src={product.image}
                  alt={product.alt}
                  width={900}
                  height={900}
                  sizes="(max-width: 760px) 92vw, 38vw"
                  unoptimized
                />
              </Link>
              <div className="guide-directory-content">
                <p className="product-category">{product.category}</p>
                <h2>
                  <Link href={`/guides/${product.slug}`}>{product.name}</Link>
                </h2>
                <p className="product-answer">{product.quickAnswer}</p>
                <dl>
                  <div>
                    <dt>Best fit</dt>
                    <dd>{product.bestFor}</dd>
                  </div>
                  <div>
                    <dt>Skip if</dt>
                    <dd>{product.skipIf}</dd>
                  </div>
                </dl>
                <Link
                  className="button button-primary"
                  href={`/guides/${product.slug}`}
                >
                  Read the complete guide
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="newsletter">
        <div>
          <p className="eyebrow">Stay in touch</p>
          <h2>Questions, corrections, and future guides.</h2>
        </div>
        <NewsletterForm source="guides-index" />
      </section>

      <SiteFooter />
    </main>
  );
}
