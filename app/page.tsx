import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "./lib/page-metadata";
import { FeaturedProductGrid } from "./components/featured-product-grid";
import { JsonLd } from "./components/json-ld";
import { NewsletterForm } from "./components/newsletter-form";
import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { resources } from "./lib/resources";
import { products, SITE_NAME, SITE_URL } from "./lib/products";
import { featuredResources } from "./lib/resources";
import { homeSystemsInspectionResource } from "./lib/home-systems-inspection-resource";
import { ovenIgniterResource } from "./lib/oven-igniter-resource";
import styles from "./home-guides.module.css";

const homepageFeaturedResources = [
  homeSystemsInspectionResource,
  ovenIgniterResource,
  ...featuredResources.filter(
    (resource) => resource.slug !== "prevent-bathroom-mold-growth-steps",
  ),
];

export const metadata = pageMetadata({
  path: "/",
  title: "Practical home troubleshooting and buying guides",
  absoluteTitle: "Trusted Home Essentials | Practical Home Troubleshooting",
  description:
    "Find a window draft, diagnose a noisy fan or size an air purifier. Compare cordless tools, vacuums and outdoor cameras with practical buying guides.",
});

export const revalidate = 3600;

export default function Home() {
  const guide = products.find((product) => product.slug === "dreame-pm20")!;
  const homeTag = "thefrontpage06-20";
  const pm20 = {
    ...guide,
    guide: "home" as const,
    affiliateTag: homeTag,
    amazonUrl: `https://www.amazon.com/dp/${guide.amazonAsin}/ref=nosim?tag=${homeTag}`,
    linkId: undefined,
    campaignId: undefined,
    campaignEndsAt: undefined,
  };
  const siteSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description:
          "Practical home troubleshooting, maintenance guidance, and source-backed product analysis.",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/favicon.svg`,
      },
      {
        "@type": "ItemList",
        name: "Featured Trusted Home Essentials troubleshooting resources",
        itemListElement: homepageFeaturedResources.map((resource, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${SITE_URL}/${resource.slug}`,
          name: resource.title,
        })),
      },
    ],
  };

  return (
    <main>
      <JsonLd data={siteSchema} />
      <SiteHeader />

      <section className={`hero ${styles.intro}`} id="top">
        <div className="hero-copy">
          <p className="eyebrow">Diagnose first. Buy second.</p>
          <h1>What can you fix before you buy?</h1>
          <p className="hero-lede">
            Find the leak in a drafty window, work out why the bathroom fan squeals
            or check whether a new tool will earn its place in the house.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/troubleshooting">
              Start troubleshooting
            </Link>
            <Link className="text-link" href="/guides">
              Compare products
            </Link>
            <Link className="text-link" href="/home-maintenance-checklist">
              Printable monthly checklist
            </Link>
          </div>
        </div>

        <nav className={styles.finder} aria-label="Find a guide by task">
          <h2>What are you working on?</h2>
          <Link href="/home-maintenance-calendar">Build your 12-month maintenance calendar</Link>
          <Link href="/stop-drafts-from-windows-without-replacement#draft-selector">Choose a seal for a drafty window</Link>
          <Link href="/essential-cordless-power-tools-diyers">Pick your first cordless tools</Link>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- This route serves a standalone HTML document. */}
          <a href="/guides/outdoor-security-cameras-without-subscription">Find a camera without a monthly fee</a>
          <Link href="/air-purifier-cadr-room-size-guide#room-calculator">Size an air purifier for your room</Link>
          <Link href="/guides/best-vacuum-for-long-hair">Compare vacuums for long hair</Link>
          <Link href="/guides/hard-floor-mops">Choose a mop for laminate floors</Link>
          <Link href="/guides/sleep-earbuds-snoring">Hear snoring through sleep earbuds?</Link>
        </nav>
      </section>

      <div className="disclosure" role="note">
        <strong>Affiliate disclosure:</strong> Some buying guides contain Amazon
        affiliate links. Troubleshooting guidance is not paid for, and a commission
        does not decide whether repair or replacement is recommended.
      </div>

      <section className="products-section" id="troubleshooting">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Featured troubleshooting</p>
            <h2>Problems worth diagnosing before replacement.</h2>
          </div>
          <p>
            Start with original field work from this house: a pre-service inspection
            of the AC, hydronic boiler, and gas water heater, plus the photographed
            Whirlpool oven repair. Then explore source-backed troubleshooting guides.
          </p>
        </div>

        <div className="product-grid">
          {homepageFeaturedResources.map((resource) => (
            <article className={`product-card ${resource.accent}`} key={resource.slug}>
              {resource.slug === homeSystemsInspectionResource.slug ? (
                <Link
                  href={`/${resource.slug}`}
                  className="product-image"
                  style={{ minHeight: 280, padding: 24 }}
                  aria-label="Read the photographed home systems pre-service inspection"
                >
                  <Image
                    src="/field/home-systems-pre-service/boiler-overview.webp"
                    alt="Crown hydronic boiler photographed during a homeowner pre-service inspection"
                    width={315}
                    height={420}
                    sizes="180px"
                    style={{ height: 240, width: "auto", maxWidth: "100%" }}
                    unoptimized
                  />
                </Link>
              ) : resource.slug === ovenIgniterResource.slug ? (
                <Link
                  href={`/${resource.slug}`}
                  className="product-image"
                  style={{ minHeight: 280, padding: 24 }}
                  aria-label="Read the photographed Whirlpool oven igniter repair"
                >
                  <Image
                    src="/repair/whirlpool-oven-igniter/whirlpool-oven-blue-flame.webp"
                    alt="Whirlpool oven bake burner with an even blue flame after the igniter replacement"
                    width={360}
                    height={480}
                    sizes="180px"
                    style={{ height: 240, width: "auto", maxWidth: "100%" }}
                    unoptimized
                  />
                </Link>
              ) : null}
              <div className="product-content">
                <p className="product-category">{resource.eyebrow}</p>
                <h3>{resource.title}</h3>
                <p className="product-answer">{resource.dek}</p>
                <div className="card-actions">
                  <Link className="button button-primary" href={`/${resource.slug}`}>
                    {resource.title}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="hero-actions">
          <Link className="text-link" href="/home-maintenance-checklist">
            Open the monthly maintenance checklist
          </Link>
          <Link className="text-link" href="/troubleshooting">
            See all troubleshooting guides
          </Link>
        </div>
      </section>

      <section className="standards" id="method">
        <div>
          <p className="eyebrow">The method behind the guides</p>
          <h2>A maintenance troubleshooting process you can reuse.</h2>
        </div>
        <div>
          <p className="hero-lede" style={{ marginTop: 0 }}>
            My electromechanical and industrial maintenance work taught me to preserve
            the evidence, separate a system into functions, and choose tests that rule
            causes in or out before replacing parts. I wrote that process down for
            homeowners, including a printable worksheet and a worked example from my
            Whirlpool oven repair.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/diagnostic-method">
              Open the diagnostic method
            </Link>
            <Link className="text-link" href="/whirlpool-oven-igniter-glows-but-wont-heat">
              See the photographed repair
            </Link>
          </div>
        </div>
      </section>

      <section className="standards" id="standards">
        <div>
          <p className="eyebrow">Our editorial standard</p>
          <h2>Useful guidance begins with the diagnosis.</h2>
        </div>
        <div className="standards-grid">
          <article>
            <span>01</span>
            <h3>Confirm the symptom</h3>
            <p>
              Describe what is actually happening before assigning a failed part or
              a replacement product to it.
            </p>
          </article>
          <article>
            <span>02</span>
            <h3>Isolate the system</h3>
            <p>
              Separate mechanical, electrical, airflow, moisture, installation,
              and control problems when the same symptom could come from several
              causes.
            </p>
          </article>
          <article>
            <span>03</span>
            <h3>Repair before replace</h3>
            <p>
              Cleaning, adjustment, a serviceable component, or a corrected
              installation belongs ahead of replacement when it solves the actual
              problem safely.
            </p>
          </article>
          <article>
            <span>04</span>
            <h3>Source the technical claim</h3>
            <p>
              Government guidance, recognized industry organizations,
              manufacturer documentation, and current specifications anchor the
              facts. Our interpretation is labeled as judgment.
            </p>
          </article>
        </div>
      </section>

      <section className="products-section" id="guides">
        <div className="section-heading">
          <div>
            <p className="eyebrow">When buying is the answer</p>
            <h2>Will this air purifier fit your room?</h2>
          </div>
          <p>
            Compare the Dreame PM20&apos;s published clean-air delivery rate with your
            room volume. Try the{" "}
            <Link className="text-link" href="/air-purifier-cadr-room-size-guide#room-calculator">
              air purifier size calculator
            </Link>{" "}
            with your own ceiling height.
          </p>
        </div>

        <FeaturedProductGrid products={[pm20]} />

        <div className="hero-actions">
          <Link className="button button-primary" href="/guides/best-vacuum-for-long-hair">
            Compare vacuums for long hair
          </Link>
          <Link className="button button-primary" href="/guides/hard-floor-mops">
            Compare mops for laminate floors
          </Link>
          <Link className="text-link" href="/guides">
            See the complete buying guide archive
          </Link>
        </div>
      </section>

      <section className="authority-strip" aria-label="How the site is built">
        <div>
          <strong>1</strong>
          <span>original diagnostic method</span>
        </div>
        <div>
          <strong>{resources.length + 2}</strong>
          <span>curated troubleshooting resources</span>
        </div>
        <div>
          <strong>0</strong>
          <span>invented hands on tests</span>
        </div>
      </section>

      <section className="newsletter">
        <div>
          <p className="eyebrow">Stay in touch</p>
          <h2>Questions, corrections, and future guides.</h2>
        </div>
        <NewsletterForm source="homepage" />
      </section>

      <SiteFooter />
    </main>
  );
}
