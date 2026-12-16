import Image from "next/image";
import Link from "next/link";
import type { ProductGuide } from "../lib/products";
import {
  REVIEWED_DATE,
  REVIEWED_DATE_LABEL,
  SITE_NAME,
  SITE_URL,
} from "../lib/products";
import { GuideOffer } from "./guide-offer";
import { CommentSection } from "./comment-section";
import { JsonLd } from "./json-ld";
import { NewsletterForm } from "./newsletter-form";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function GuidePage({ product }: { product: ProductGuide }) {
  const articleUrl = `${SITE_URL}/guides/${product.slug}`;
  const reviewedDate = product.reviewedDate ?? REVIEWED_DATE;
  const reviewedDateLabel = product.reviewedDateLabel ?? REVIEWED_DATE_LABEL;
  const isPm20 = product.slug === "dreame-pm20";
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: product.metaTitle,
    description: product.metaDescription,
    image: `${SITE_URL}${product.image}`,
    datePublished: product.publishedDate ?? reviewedDate,
    dateModified: reviewedDate,
    mainEntityOfPage: articleUrl,
    author: {
      "@type": "Person",
      "@id": SITE_URL + "/about#jim",
      name: "Jim",
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    about: {
      "@type": "Thing",
      name: product.name,
      identifier: product.amazonAsin,
    },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Buying guides",
        item: `${SITE_URL}/guides`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: articleUrl,
      },
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: product.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const listing = (
    <>
      <GuideOffer
        guide={product.guide}
        href={product.amazonUrl}
        productName={product.name}
        amazonAsin={product.amazonAsin}
        affiliateTag={product.affiliateTag}
        campaignId={product.campaignId}
        linkId={product.linkId}
        placementId={isPm20 ? "pm20-verdict" : product.slug + "-hero"}
        className="hero-buy-button"
      />
      <p className="listing-note">
        Price, availability, seller, and included variation can change.
        Confirm the current Amazon listing before ordering.
      </p>
    </>
  );

  return (
    <main>
      <JsonLd data={[articleSchema, breadcrumbSchema, faqSchema]} />
      <SiteHeader />

      <div className="disclosure compact" role="note">
        <strong>Affiliate disclosure:</strong> As an Amazon Associate, I earn from
        qualifying purchases.
        {product.campaignId ? (
          <>
            {" "}I may also earn an extra commission through Amazon Creator Connections
            on eligible purchases while the campaign is active.
          </>
        ) : null}
      </div>

      <article className={`guide-page ${product.accent}`}>
        <div className="guide-shell">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/guides">Guides</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{product.shortName}</span>
          </nav>

          <header className="guide-hero">
            <div className="guide-hero-copy">
              <p className="eyebrow">{product.category} buying guide</p>
              <h1>{product.metaTitle.replace(" Guide:", ":")}</h1>
              <p className="guide-dek">{product.dek}</p>
              <div className="review-meta">
                <span>By <Link href="/about#jim">Jim</Link></span>
                <span>Reviewed {reviewedDateLabel}</span>
                <span>{isPm20 ? "Based on published specifications and calculations" : "Published specification assessment"}</span>
              </div>
              {isPm20 ? <a className="text-link" href="#quick-answer-title">See the room size estimate ↓</a> : listing}
            </div>
            <div className="guide-visual">
              <Image
                src={product.image}
                alt={product.alt}
                width={1200}
                height={1200}
                sizes="(max-width: 820px) 92vw, 44vw"
                priority
                unoptimized
              />
            </div>
          </header>

          <section className="quick-answer" aria-labelledby="quick-answer-title">
            <p className="answer-label">The quick answer</p>
            <h2 id="quick-answer-title">
              {isPm20 ? "What size room can the Dreame PM20 handle?" : `Is the ${product.name} worth considering?`}
            </h2>
            <p>{product.quickAnswer}</p>
            {isPm20 && (
              <p>
                <Link className="text-link" href="/air-purifier-cadr-room-size-guide#room-calculator">
                  Try the room size calculator with the PM20’s 400 m³/h rating
                </Link>
              </p>
            )}
            <div className="fit-split">
              <div>
                <span>Best fit</span>
                <p>{product.bestFor}</p>
              </div>
              <div>
                <span>Skip it if</span>
                <p>{product.skipIf}</p>
              </div>
            </div>
          </section>

          <section className="guide-section guide-verdict">
            <div className="section-kicker">Editorial assessment</div>
            <div>
              <h2>{isPm20 ? "What does 1,690 square feet mean in practice?" : "The bottom line"}</h2>
              <p className="large-copy">{product.bottomLine}</p>
              <p className="method-note">
                {isPm20 ? (
                  <>
                    We used <a className="text-link" href={product.manufacturerUrl}>Dreame’s PM20 rating</a> and
                    the <a className="text-link" href="https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home">EPA sizing table</a>.
                    We haven’t measured the PM20 in a home or lab.
                  </>
                ) : (
                  <>This guide is based on current manufacturer specifications and product listing information.
                    Trusted Home Essentials has not completed hands on testing of this product.</>
                )}
              </p>
              {isPm20 && <div style={{ marginTop: "1.5rem" }}>{listing}</div>}
            </div>
          </section>

          <section className="guide-section facts-section" aria-labelledby="key-facts">
            <div className="section-kicker">Source checked facts</div>
            <div>
              <h2 id="key-facts">Key facts before you buy</h2>
              <dl className="spec-list">
                {product.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="strengths-section">
            <article>
              <p className="eyebrow">Why it stands out</p>
              <h2>Useful strengths</h2>
              <ol className="editorial-list">
                {product.strengths.map((item, index) => (
                  <li key={item}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <p>{item}</p>
                  </li>
                ))}
              </ol>
            </article>
            <article>
              <p className="eyebrow">Where to pause</p>
              <h2>Real tradeoffs</h2>
              <ol className="editorial-list">
                {product.tradeoffs.map((item, index) => (
                  <li key={item}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <p>{item}</p>
                  </li>
                ))}
              </ol>
            </article>
          </section>

          <section className="use-case-section" aria-labelledby="use-cases">
            <div className="section-heading compact-heading">
              <div>
                <p className="eyebrow">Decision context</p>
                <h2 id="use-cases">Where this product makes sense</h2>
              </div>
              <p>
                These are practical fit scenarios based on the published feature
                set, not claims about results in every home.
              </p>
            </div>
            <div className="use-case-grid">
              {product.useCases.map((item, index) => (
                <article key={item.title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="checklist-section">
            <div>
              <p className="eyebrow">Before checkout</p>
              <h2>Four checks that prevent a bad fit</h2>
            </div>
            <ol>
              {product.checks.map((item, index) => (
                <li key={item}>
                  <span>{index + 1}</span>
                  <p>{item}</p>
                </li>
              ))}
            </ol>
            <GuideOffer
              guide={product.guide}
              href={product.amazonUrl}
              productName={product.name}
              amazonAsin={product.amazonAsin}
              affiliateTag={product.affiliateTag}
              campaignId={product.campaignId}
              linkId={product.linkId}
              placementId={isPm20 ? "pm20-checklist" : product.slug + "-checklist"}
              showPhoto={false}
              className="checklist-button"
            >
              Check the current listing
            </GuideOffer>
          </section>

          <section className="faq-section" aria-labelledby="faq-title">
            <div>
              <p className="eyebrow">Clear answers</p>
              <h2 id="faq-title">{product.name} FAQ</h2>
            </div>
            <div className="faq-list">
              {product.faq.map((item) => (
                <details key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="sources-section" aria-labelledby="sources-title">
            <div>
              <p className="eyebrow">Evidence</p>
              <h2 id="sources-title">Sources and method</h2>
            </div>
            <div>
              <p>
                {isPm20
                  ? `Specifications were reviewed on ${reviewedDateLabel}. The room-size calculations use the published CADR and independent EPA and AHAM sizing guidance. We separate manufacturer claims from our calculations and editorial judgment.`
                  : `Specifications were reviewed on ${reviewedDateLabel}. We separate manufacturer claims from our editorial judgment and do not present this guide as hands on testing.`}
              </p>
              <ol>
                <li>
                  <a
                    href={product.manufacturerUrl}
                    target="_blank"
                    rel="noopener"
                  >
                    {product.manufacturerLabel}
                  </a>
                </li>
                {isPm20 ? (
                  <>
                    <li>
                      <a
                        href="https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home"
                        target="_blank"
                        rel="noopener"
                      >
                        U.S. EPA guide to air cleaners in the home
                      </a>
                    </li>
                    <li>
                      <a
                        href="https://ahamverifide.org/wp-content/uploads/2026/02/AHAM-White-Paper_Air-Cleaner-ACH_2025.pdf"
                        target="_blank"
                        rel="noopener"
                      >
                        AHAM air cleaner and air changes per hour white paper
                      </a>
                    </li>
                    <li>
                      <Link href="/air-purifier-cadr-room-size-guide">
                        Trusted Home Essentials CADR and room size guide
                      </Link>
                    </li>
                  </>
                ) : null}
                <li>
                  <GuideOffer
                    guide={product.guide}
                    inline
                    showPhoto={false}
                    href={product.amazonUrl}
                    productName={product.name}
                    amazonAsin={product.amazonAsin}
                    affiliateTag={product.affiliateTag}
                    campaignId={product.campaignId}
                    linkId={product.linkId}
                    placementId={isPm20 ? "pm20-sources" : product.slug + "-sources"}
                  >
                    Current Amazon listing for {product.name}
                  </GuideOffer>
                </li>
                <li>
                  <Link href="/editorial-policy">
                    Trusted Home Essentials editorial policy
                  </Link>
                </li>
              </ol>
            </div>
          </section>

          <CommentSection guideSlug={product.slug} />
        </div>

        <section className="newsletter guide-newsletter">
          <div>
            <p className="eyebrow">Stay in touch</p>
            <h2>Questions, corrections, and future guides.</h2>
          </div>
          <NewsletterForm source={`guide-${product.slug}`} />
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
