import type { Metadata } from "next";
import Link from "next/link";
import { AffiliateButton } from "../../components/affiliate-button";
import { JsonLd } from "../../components/json-ld";
import { SiteFooter } from "../../components/site-footer";
import { SiteHeader } from "../../components/site-header";
import { SITE_NAME, SITE_URL } from "../../lib/products";
import { PadEstimator } from "./pad-estimator";
import styles from "./guide.module.css";

const tag = "thefloorguide-20";
const path = "/guides/hard-floor-mops";
const title = "Which mop fits your hard floors?";
const description =
  "Compare Bona and MEXERRIS flat mops, BISSELL SpinWave and Swiffer PowerMop. Estimate pad use and decide when a cleaner refill is enough.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { type: "article", title, description, url: path, siteName: SITE_NAME },
  twitter: { card: "summary", title, description },
};

const mops = [
  {
    id: "bona",
    asin: "B00DVHIF06",
    name: "Bona Premium Microfiber Floor Mop",
    brand: "Bona",
    job: "Dust and pet hair",
    type: "Manual · Washable pads",
    why: "If hair gathers along the baseboards, start with the dry dusting pad. Switch to the cleaning pad for footprints. Both pads can go through the wash.",
    tradeoff: "You apply cleaner separately. If you want a trigger on the handle, look at the PowerMop.",
    source: "https://www.bona.com/en-us/homeowner/microfiber-mop",
  },
  {
    id: "mexerris",
    asin: "B07V4R1YS9",
    name: "MEXERRIS Microfiber Flat Mop",
    brand: "MEXERRIS",
    job: "Several rooms in a row",
    type: "Manual · Washable pads",
    why: "Keep a fresh pad ready for the kitchen after you finish the entryway. This flat mop has an adjustable handle and comes with multiple washable pads for dry or damp cleaning.",
    tradeoff: "You do the scrubbing by hand. Check how many pads come with the kit if you want to finish every room before doing laundry.",
    source: "https://mexerris.com/products/microfiber-dsut-mops-for-hardwood-floor-cleaning-mexerris-flat-floor-mop-with-4-washable-pads-and-1-scrubber-59-adjustable-stainless-steel-handle-for-laminate-tile-laminate-wood-tile-vinyl",
  },
  {
    id: "spinwave",
    asin: "B08J4739TQ",
    name: "BISSELL SpinWave Hard Floor Expert",
    brand: "BISSELL",
    job: "Sticky kitchen spots",
    type: "Corded · Rotating pads",
    why: "If you keep going over the same patch under the table, the SpinWave turns the pads for you. Guide the mop across a compatible sealed floor and use the spray control where needed.",
    tradeoff: "You need a nearby outlet and a place to store the machine. Plan to empty the tank and wash the pads after cleaning.",
    source: "https://www.bissell.com/product/spinwave-hard-floor-spin-mop-2039A.html",
  },
  {
    id: "powermop",
    asin: "B0C1DWC251",
    name: "Swiffer PowerMop Multi-Surface Kit",
    brand: "Swiffer",
    job: "Quick spill cleanup",
    type: "Battery spray · Disposable pads",
    why: "For a small spill, attach a pad, spray and wipe. The batteries power the spray. You move the pad across the floor and throw it away when you finish.",
    tradeoff: "Budget for pads and solution. Swiffer excludes unfinished, oiled or waxed wood and unsealed tile from the recommended surfaces.",
    source: "https://www.swiffer.com/en-us/shop-products/mopping/swiffer-powermop-multi-surface-kit",
  },
];

const cleaner = {
  id: "black-diamond",
  asin: "B0056IV0AA",
  name: "Black Diamond Stoneworks Wood & Laminate Floor Cleaner",
  brand: "Black Diamond",
  job: "I only need cleaner",
  type: "Cleaner only · One gallon",
  why: "If your mop still holds a clean pad securely and you liked the results before the bottle ran out, keep the mop. This ready-to-use refill is an option for compatible sealed wood or laminate floors.",
  tradeoff: "Check your floor maker’s care instructions first. Apply as directed on the label. Only put it in a spray mop or powered machine if the equipment maker explicitly allows it.",
  source: "https://bdstoneworks.com/products/wood-laminate-floor-cleaner-w-ps3-1",
};

function Product({ item, index }: { item: typeof cleaner; index: number }) {
  return (
    <section id={item.id} className={styles.product} aria-labelledby={item.id + "-name"}>
      <div>
        <p className={styles.label}>0{index} &nbsp; / &nbsp; {item.job}</p>
        <h2 id={item.id + "-name"}>{item.name}</h2>
        <p className={styles.type}>{item.type}</p>
      </div>
      <div className={styles.copy}>
        <p>{item.why}</p>
        <p>{item.tradeoff}</p>
        <a href={item.source}>{item.brand} product details</a>
      </div>
      <AffiliateButton
        href={"https://www.amazon.com/dp/" + item.asin + "/ref=nosim?tag=" + tag}
        productName={item.name}
        amazonAsin={item.asin}
        affiliateTag={tag}
        linkId={"floor-" + item.id}
      >
        View on Amazon (paid link)
      </AffiliateButton>
    </section>
  );
}

export default function HardFloorMops() {
  return (
    <main>
      <SiteHeader />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: title,
        description,
        mainEntityOfPage: SITE_URL + path,
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        datePublished: "2026-12-11",
      }} />
      <article className={styles.guide} data-product-comparison="">
        <header className={styles.hero} id="start">
          <div>
            <p className={styles.label}><Link href="/guides">Buying guides</Link> &nbsp; / &nbsp; Floor care</p>
            <h1>{title}</h1>
            <p className={styles.lede}>
              A dry pad can pick up pet hair. A spinning pad can help with sticky spots.
              A spray button saves you a trip back to the bottle. Which of those jobs
              do you do most often?
            </p>
          </div>
          <nav className={styles.menu} aria-label="Jump to a cleaning task">
            <p>What needs cleaning?</p>
            {[...mops, cleaner].map((item, i) => (
              <a href={"#" + item.id} key={item.id}>
                <span>0{i + 1}</span>{item.job}<span aria-hidden="true">↘</span>
              </a>
            ))}
          </nav>
        </header>

        <div className={styles.note} role="note">
          <p>As an Amazon Associate I earn from qualifying purchases.</p>
          <a href="#pad-use">Estimate annual pad use ↓</a>
        </div>
        <p className={styles.check}>
          <strong>Check your floor finish first.</strong> Find the care instructions for your
          flooring before using liquid. If the finish is unknown, stick with dry dusting
          until you know how much moisture it can take.
        </p>

        {mops.map((item, i) => <Product key={item.id} item={item} index={i + 1} />)}
        <PadEstimator />
        <Product item={cleaner} index={5} />

        <footer className={styles.footer}>
          <p>
            <strong>How we compared these products</strong> · December 11, 2026<br />
            We used manufacturer descriptions to compare pad care, spray controls and
            scrubbing effort. Our recommendations reflect those features. We did
            not test the mops side by side. See{" "}
            <a href="https://www.swiffer.com/en-us/powermop">Swiffer’s surface guidance</a>{" "}
            for floor restrictions.
          </p>
          <a href="#start">Back to the comparison ↑</a>
        </footer>
      </article>
      <SiteFooter />
    </main>
  );
}
