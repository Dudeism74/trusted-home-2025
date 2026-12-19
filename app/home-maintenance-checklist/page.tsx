import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "../lib/page-metadata";
import { GuideOffer } from "../components/guide-offer";
import { JsonLd } from "../components/json-ld";
import { NewsletterForm } from "../components/newsletter-form";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import {
  HOME_MAINTENANCE_PUBLISHED_DATE,
  HOME_MAINTENANCE_UPDATED_DATE,
  HOME_MAINTENANCE_PUBLISHED_DATE_LABEL,
  HOME_MAINTENANCE_AFFILIATE_TAG,
  HOME_MAINTENANCE_SLUG,
  homeMaintenanceFaq,
  homeMaintenanceProductRecommendations,
  homeMaintenanceSources,
  monthlyMaintenancePlans,
  recurringMaintenanceTasks,
} from "../lib/home-maintenance-checklist";
import { SITE_NAME, SITE_URL } from "../lib/products";
import { PrintChecklistButton } from "./print-button";
import styles from "./page.module.css";

const ARTICLE_URL = `${SITE_URL}/${HOME_MAINTENANCE_SLUG}`;
const HERO_IMAGE_PATH = "/maintenance/home-maintenance-checklist-hero-2026.webp";
const SOCIAL_IMAGE_PATH = "/maintenance/home-maintenance-checklist-social-2026.webp";
const IMAGE_URL = SITE_URL + SOCIAL_IMAGE_PATH;
const toolId = (name: string) => "tool-" + name.replace(/ /g, "-");
const PDF_PATH = "/maintenance/home-maintenance-checklist-by-month.pdf";
const META_TITLE = "Home Maintenance Checklist by Month (Free Printable PDF)";
const META_DESCRIPTION =
  "Download a free two-page home maintenance checklist by month. Track monthly checks, 40 seasonal tasks and repairs from January to December. No email required.";

export const metadata = pageMetadata({
  path: `/${HOME_MAINTENANCE_SLUG}`,
  title: META_TITLE,
  absoluteTitle: META_TITLE + " | " + SITE_NAME,
  description: META_DESCRIPTION,
  published: HOME_MAINTENANCE_PUBLISHED_DATE,
  modified: HOME_MAINTENANCE_UPDATED_DATE,
  image: {
    url: IMAGE_URL,
    width: 1728,
    height: 910,
    alt: "Home maintenance tools, an HVAC filter and a monthly checklist on a porch table",
  },
});

export default function HomeMaintenanceChecklistPage() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Home maintenance checklist by month",
    encoding: { "@type": "MediaObject", contentUrl: SITE_URL + PDF_PATH, encodingFormat: "application/pdf" },
    description: META_DESCRIPTION,
    image: IMAGE_URL,
    datePublished: HOME_MAINTENANCE_PUBLISHED_DATE,
    dateModified: HOME_MAINTENANCE_UPDATED_DATE,
    mainEntityOfPage: ARTICLE_URL,
    articleSection: "Home maintenance planning",
    isAccessibleForFree: true,
    author: {
      "@type": "Person",
      name: "Jim",
      url: `${SITE_URL}/about`,
      jobTitle: "Industrial maintenance mechanic",
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    about: [
      "Preventive home maintenance",
      "Home safety",
      "HVAC maintenance",
      "Moisture control",
      "Appliance maintenance",
    ],
    citation: homeMaintenanceSources.map((source) => source.url),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Troubleshooting",
        item: `${SITE_URL}/troubleshooting`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: META_TITLE,
        item: ARTICLE_URL,
      },
    ],
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Month-by-month home maintenance schedule",
    numberOfItems: monthlyMaintenancePlans.length,
    itemListElement: monthlyMaintenancePlans.map((plan, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `${plan.month}: ${plan.focus}`,
      url: `${ARTICLE_URL}#${plan.month.toLowerCase()}`,
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: homeMaintenanceFaq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <main className={styles.page}>
      <JsonLd data={[articleSchema, breadcrumbSchema, itemListSchema, faqSchema]} />
      <SiteHeader />

      <article data-the-tool="home-maintenance-checklist">
        <div className={styles.shell}>
          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/troubleshooting">Troubleshooting</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Monthly maintenance checklist</span>
          </nav>

          <header className={styles.hero}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>Free printable PDF · No email required</p>
              <h1>Home maintenance checklist by month</h1>
              <p className={styles.dek}>
                Print the two-page checklist with 40 seasonal tasks and room for
                repair notes. Prefer a digital schedule? Choose tasks for your
                climate and equipment, then import 12 months into your calendar app.
              </p>
              <div className={styles.meta}>
                <span>By <Link href="/about">Jim</Link></span>
                <span>Published {HOME_MAINTENANCE_PUBLISHED_DATE_LABEL}</span>
                <span>Updated <time dateTime={HOME_MAINTENANCE_UPDATED_DATE}>December 19, 2026</time></span>
                <span>Source-backed and ungated</span>
              </div>
              <div className={styles.heroActions}>
                <a href={PDF_PATH} download className={styles.printButton} data-the-action="download_pdf">
                  Download free PDF
                </a>
                <Link className="button button-primary" href="/home-maintenance-calendar">
                  Build my calendar
                </Link>
                <PrintChecklistButton className={styles.jumpLink} />
                <a href="#months" className={styles.jumpLink}>Jump to a month</a>
                <p className={styles.pdfHint}>
                  For the full instructions, choose Print or save as PDF.
                  In Chrome, choose <strong>Save as PDF</strong> under
                  {" "}<strong>Destination</strong>, then select <strong>Save</strong>.
                </p>
              </div>
            </div>

            <figure className={styles.heroFigure}>
              <Image
                src={HERO_IMAGE_PATH}
                alt="Home maintenance tools, an HVAC filter, and a blank monthly checklist on a porch table"
                width={1729}
                height={910}
                sizes="(max-width: 980px) 92vw, 48vw"
                priority
                unoptimized
              />
              <figcaption>
                Keep the filter size, last service date and next appointment
                together. Check your equipment manual for service intervals.
              </figcaption>
            </figure>
          </header>
        </div>

        <div className={styles.shell}>
          <nav id="months" className={styles.monthNav} aria-label="Jump to a month">
            <p>Jump to a month</p>
            <div>
              {monthlyMaintenancePlans.map((plan) => (
                <a key={plan.month} href={`#${plan.month.toLowerCase()}`} aria-label={plan.month}>
                  {plan.month.slice(0, 3)}
                </a>
              ))}
            </div>
          </nav>

          <section className={styles.quickAnswer} aria-labelledby="quick-answer-title">
            <p className={styles.quickLabel}>The quick answer</p>
            <div>
              <h2 id="quick-answer-title">What maintenance should you do every month?</h2>
              <p>
                Test smoke and carbon monoxide alarms. Look for leaks under sinks
                and around supply hoses. During heavy use, check the HVAC filter.
                If you have GFCI outlets or an automatic garage door, follow the
                manufacturer’s monthly test instructions. Clean the dryer lint
                filter before every load.
              </p>
              <p>
                <strong>What changed since last month?</strong> A check mark alone
                won’t tell you whether a problem came back. Try a note like
                “April 6, kitchen sink. Cabinet floor damp after the dishwasher ran.
                Plumber repaired the drain connection April 7. Dry on April 8.”
              </p>
              <p>
                <a href="#affiliate-kit-title">See the four optional tools</a> for
                humidity, appliance temperature, leak alerts and dryer vents.
              </p>
              <p>
                When the weather turns cold, <Link href="/stop-drafts-from-windows-without-replacement">check for window drafts before choosing a fix</Link>.
              </p>
            </div>
          </section>

          <section className={styles.recurring} aria-labelledby="recurring-title">
            <header className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>Keep these on repeat</p>
                <h2 id="recurring-title">Monthly checks and dryer care</h2>
              </div>
              <p>
                Check off tasks as you go. The page doesn’t save your progress.
                Use the printable copy to keep a record across months.
              </p>
            </header>
            <div className={styles.recurringGrid}>
              {recurringMaintenanceTasks.map((task) => (
                <article className={styles.recurringCard} key={task.title}>
                  <div className={styles.checkRow}>
                    <input
                      type="checkbox"
                      aria-label={`Mark ${task.title} complete`}
                    />
                    <span>{task.scope}</span>
                  </div>
                  <h3>{task.title}</h3>
                  <p>{task.detail}</p>
                  {task.href ? <Link href={task.href}>Open the related guide</Link> : null}
                </article>
              ))}
            </div>
          </section>

          <section className={styles.calendar} aria-labelledby="calendar-title">
            <header className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>Twelve manageable checkpoints</p>
                <h2 id="calendar-title">The month-by-month home maintenance checklist</h2>
              </div>
              <p>
                Move cooling service ahead of your first hot spell and freeze
                protection ahead of your first frost. Address leaks and failed
                safety checks as soon as you find them.
              </p>
            </header>

            <div className={styles.monthGrid}>
              {monthlyMaintenancePlans.map((plan, index) => (
                <section
                  className={styles.monthCard}
                  id={plan.month.toLowerCase()}
                  key={plan.month}
                >
                  <header>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <h3><span>{plan.month} </span>{plan.focus}</h3>
                    </div>
                  </header>
                  <p className={styles.monthSummary}>{plan.summary}</p>
                  <ul>
                    {plan.tasks.map((task) => (
                      <li key={task.title}>
                        <input
                          type="checkbox"
                          aria-label={`Mark ${task.title} complete for ${plan.month}`}
                        />
                        <div>
                          <span className={styles.scope}>{task.scope}</span>
                          <h4>{task.title}</h4>
                          <p>{task.detail}</p>
                          {task.href ? (
                            <Link href={task.href}>Use the diagnostic guide</Link>
                          ) : null}
                          {task.tool ? (
                            <div><a href={`#${toolId(task.tool)}`}>See the optional {task.tool}</a></div>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>

          <section data-product-comparison className={styles.affiliateKit} aria-labelledby="affiliate-kit-title">
            <header className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>Optional maintenance kit</p>
                <h2 id="affiliate-kit-title">Which tools can help with these checks?</h2>
              </div>
              <div className={styles.affiliateIntro}>
                <p>
                  These are researched starting points selected from published
                  manufacturer specifications. Jim has not completed hands-on
                  testing of these exact models, so verify fit before ordering.
                </p>
                <p>
                  <strong>Affiliate disclosure:</strong> As an Amazon Associate I
                  earn from qualifying purchases. Each Amazon button is a paid
                  link. Read the full <Link href="/affiliate-disclosure">affiliate disclosure</Link>.
                </p>
              </div>
            </header>

            <div className={styles.affiliateGrid}>
              {homeMaintenanceProductRecommendations.map((item) => (
                <article id={toolId(item.tool)} className={styles.affiliateCard} key={item.amazonAsin}>
                  <p className={styles.productTask}>{item.task}</p>
                  <h3>{item.productName}</h3>
                  <p className={styles.productReason}>{item.reason}</p>
                  <p className={styles.fitWarning}>
                    <strong>Check before buying:</strong> {item.fitWarning}
                  </p>
                  <div className={styles.productActions}>
                    <GuideOffer
                      guide="checklist"
                      href={item.amazonUrl}
                      productName={item.productName}
                      amazonAsin={item.amazonAsin}
                      placementId={`checklist-${item.amazonAsin}`}
                      affiliateTag={HOME_MAINTENANCE_AFFILIATE_TAG}
                      className={styles.productLink}
                    >
                      View exact product on Amazon (paid link)
                    </GuideOffer>
                    <a
                      href={item.manufacturerSource.url}
                      target="_blank"
                      rel="noopener"
                      className={styles.specLink}
                    >
                      {item.manufacturerSource.label}
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <aside className={styles.fitFirst} aria-label="Products that require a fit check">
              <strong>Why no universal HVAC filter or weatherstrip pick?</strong>
              <p>
                Filter dimensions, filter type, and equipment airflow requirements
                must match the HVAC system. Weatherstrip profile and compression
                must match the moving joint. Those checklist tasks intentionally
                have no shopping link until the exact fit is known.
              </p>
            </aside>
          </section>

          <section className={styles.boundaries} aria-labelledby="boundaries-title">
            <div>
              <p className={styles.eyebrow}>Safety</p>
              <h2 id="boundaries-title">When should you call a professional?</h2>
            </div>
            <div>
              <p>
                If you suspect a gas leak or a carbon monoxide alarm sounds, get
                outside and call 911 from a safe location. Leave electrical faults,
                structural movement, unsafe roof access and refrigerant work to
                qualified professionals.
              </p>
              <p>
                If a protective device trips, a safety alarm sounds, or a leak
                returns, treat that as diagnostic evidence. Do not bypass the device
                or cover the symptom with a replacement product.
              </p>
            </div>
          </section>

          <section className={styles.faq} aria-labelledby="faq-title">
            <header className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>Clear answers</p>
                <h2 id="faq-title">Home maintenance checklist questions</h2>
              </div>
            </header>
            <div className={styles.faqList}>
              {homeMaintenanceFaq.map((item) => (
                <details key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className={styles.sources} aria-labelledby="sources-title">
            <header>
              <p className={styles.eyebrow}>Evidence and limits</p>
              <h2 id="sources-title">Sources behind the schedule</h2>
            </header>
            <div>
              <p>
                Jim grouped these tasks by month to spread out the work. The
                sources below explain what to check. Follow your equipment
                manual, local code and lease for your home.
              </p>
              <ol>
                {homeMaintenanceSources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noopener">
                      {source.label}
                    </a>
                    <span>{source.supports}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>
      </article>

      <section className={`newsletter ${styles.newsletter}`}>
        <div>
          <p className="eyebrow">Stay in touch</p>
          <h2>Questions, corrections, and future guides.</h2>
        </div>
        <NewsletterForm source="home-maintenance-checklist" />
      </section>

      <SiteFooter />
    </main>
  );
}
