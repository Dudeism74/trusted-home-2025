import { pageMetadata } from "../../lib/page-metadata";
import Link from "next/link";
import { GuideOffer } from "../../components/guide-offer";
import { JsonLd } from "../../components/json-ld";
import { SiteFooter } from "../../components/site-footer";
import { SiteHeader } from "../../components/site-header";
import { SITE_NAME, SITE_URL } from "../../lib/products";
import { PadEstimator } from "./pad-estimator";
import styles from "./guide.module.css";

const tag = "thefloorguide-20";
const path = "/guides/hard-floor-mops";
const title = "What’s the best mop for laminate floors?";
const description =
  "Our pick for everyday dust and footprints is the Bona Premium Microfiber Floor Mop. See how to use it without a bucket and when a spray or spin mop makes sense.";

export const metadata = pageMetadata({
  path,
  title,
  description,
  published: "2026-12-11",
  modified: "2026-12-16",
});

const mops = [
  {
    id: "bona",
    pad: "Washable dusting and cleaning pads",
    limitation: "Separate spray bottle needed",
    asin: "B00DVHIF06",
    name: "Bona Premium Microfiber Floor Mop",
    brand: "Bona",
    job: "Everyday dust and footprints",
    type: "Manual · Washable pads",
    why: "For a hallway with pet hair along the edges and a few muddy prints by the door, you can dust the whole floor and damp-clean just the marks. Both pads are washable.",
    tradeoff: "This is the manual Bona. Keep a separate spray bottle handy. If you prefer a trigger on the handle, compare the Swiffer PowerMop below.",
    source: "https://www.bona.com/en-us/homeowner/microfiber-mop",
  },
  {
    id: "mexerris",
    pad: "Washable microfiber pads",
    limitation: "Scrubbing is manual",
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
    pad: "Powered rotating pads",
    limitation: "Does not collect dirty water in a tank",
    asin: "B08J4739TQ",
    name: "BISSELL SpinWave Hard Floor Expert",
    brand: "BISSELL",
    job: "Sticky kitchen spots",
    type: "Corded · Rotating pads",
    why: "If a clean pad takes several passes to lift the same sticky spot under the table, the SpinWave can do the scrubbing for you. Its pads rotate as you steer. Check that your sealed floor allows this kind of cleaning.",
    tradeoff: "The dirt ends up on the pads. If you want a machine that sucks dirty water into a separate tank, look for a vacuum mop with a recovery tank.",
    source: "https://www.bissell.com/product/spinwave-hard-floor-spin-mop-2039A.html",
  },
  {
    id: "powermop",
    pad: "Disposable pads",
    limitation: "Replacement pads and solution add ongoing costs",
    asin: "B0C1DWC251",
    name: "Swiffer PowerMop Multi-Surface Kit",
    brand: "Swiffer",
    job: "Quick cleanup with a spray handle",
    type: "Battery spray · Disposable pads",
    why: "Choose the PowerMop if you’d rather toss a used pad than wash it. The batteries power the spray. You still do the wiping.",
    tradeoff: "At two cleanings a week with one fresh pad each time, you’d use 104 pads a year. Factor in the cleaning solution, too. Use the calculator below to try your own routine.",
    source: "https://www.swiffer.com/en-us/shop-products/mopping/swiffer-powermop-multi-surface-kit",
  },
];

const cleaner = {
  id: "black-diamond",
  pad: "None (cleaner only)",
  limitation: "Check floor and equipment compatibility",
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
      <GuideOffer
        guide="floors"
        href={"https://www.amazon.com/dp/" + item.asin + "/ref=nosim?tag=" + tag}
        productName={item.name}
        amazonAsin={item.asin}
        affiliateTag={tag}
        linkId={"floor-" + item.id}
      >
        View on Amazon (paid link)
      </GuideOffer>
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
        image: SITE_URL + "/social/hard-floor-mops.png",
        mainEntityOfPage: SITE_URL + path,
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        datePublished: "2026-12-11",
        dateModified: "2026-12-16",
      }} />
      <article className={styles.guide} data-product-comparison="">
        <header className={styles.hero} id="start">
          <div>
            <p className={styles.label}><Link href="/guides">Buying guides</Link> &nbsp; / &nbsp; Floor care</p>
            <h1>{title}</h1>
            <p className={styles.lede}>
              If you want one mop for everyday dust, pet hair and footprints, we’d pick
              the <a href="#bona">Bona Premium Microfiber Floor Mop</a>. You can switch
              from a dry dusting pad to a washable cleaning pad on the same handle.
            </p>
            <a className={styles.howLink} href="#no-bucket">How to use it without a bucket ↓</a>
            <p className={styles.type}>
              By <Link href="/about">{SITE_NAME}</Link> · Updated <time dateTime="2026-12-16">December 16, 2026</time>
              <br />We compared manufacturer instructions and floor care guidance.
              We haven’t tested these mops side by side.
            </p>
          </div>
          <nav className={styles.menu} aria-label="Jump to a cleaning task">
            <p>What matters most to you?</p>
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
          <strong>Can you wet mop laminate?</strong> Check your floor maker’s instructions first.
          For example, <a href="https://shawfloors.com/en-us/care-and-warranties/laminate">Shaw’s
          laminate care guide</a> advises against wet mopping and recommends a hard-floor
          vacuum attachment with the beater bar off. Unsure what you have? Start with dry
          dusting or <Link href="/guides/best-vacuum-for-long-hair">vacuum up loose hair</Link> with
          a suction-only head.
        </p>

        <section className={styles.comparison} aria-labelledby="mop-comparison-title">
          <h2 id="mop-comparison-title">Compare the floor-care picks</h2>
          <div className={styles.comparisonScroll} tabIndex={0} role="region" aria-label="Scrollable floor-care comparison">
            <table>
              <caption>Four mops and one cleaner refill, based on manufacturer guidance.</caption>
              <thead>
                <tr>
                  <th scope="col">Model</th>
                  <th scope="col">Pad type</th>
                  <th scope="col">Best for</th>
                  <th scope="col">Limitation</th>
                </tr>
              </thead>
              <tbody>
                {[...mops, cleaner].map((item) => (
                  <tr key={item.id}>
                    <th scope="row"><a href={"#" + item.id}>{item.name}</a></th>
                    <td>{item.pad}</td>
                    <td>{item.job}</td>
                    <td>{item.limitation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <Product item={mops[0]} index={1} />
        <section className={styles.routine} id="no-bucket" aria-labelledby="routine-title">
          <p className={styles.label}>Using the manual Bona</p>
          <h2 id="routine-title">How do you wet and wring the pad without a bucket?</h2>
          <ol>
            <li>
              <h3>Pick up loose dirt first.</h3>
              <p>Run the dry dusting pad along the edges and across the room.
                If that takes care of the mess, you’re done.</p>
            </li>
            <li>
              <h3>Mist the cleaning pad.</h3>
              <p>Switch pads. If your flooring allows damp cleaning, use a spray bottle
                to lightly mist the cleaning pad with a compatible cleaner.
                Wipe the footprints without soaking the seams.</p>
            </li>
            <li>
              <h3>Rinse and squeeze by hand.</h3>
              <p>When the pad gets dirty, peel it off, rinse it in the sink and squeeze
                out excess water. Reattach it while it’s just damp. There’s no pedal
                or built-in wringer on this model.</p>
            </li>
          </ol>
          <a href={mops[0].source}>Bona’s instructions for the microfiber mop</a>
        </section>
        {mops.slice(1).map((item, i) => <Product key={item.id} item={item} index={i + 2} />)}
        <PadEstimator />
        <Product item={cleaner} index={5} />

        <section className={styles.questions} aria-labelledby="questions-title">
          <h2 id="questions-title">Before replacing your mop</h2>
          <details>
            <summary>My O-Cedar broke. Do I need a whole new mop?</summary>
            <p>Check which part failed and look up the exact model. If the handle and
              head still work, a replacement pad or refill may be enough. If the bucket
              or wringer is the part you’re tired of dealing with, a <a href="#bona">flat
              mop with washable pads</a> lets you leave it behind.</p>
          </details>
          <details>
            <summary>Why does my mop seem to push dirt around?</summary>
            <p>Try a small patch with a fresh pad after removing loose grit. If it
              comes clean, swap pads more often as you move between rooms. If a sticky
              mark still needs repeated scrubbing, compare the <a href="#spinwave">SpinWave</a>.
              For a film that returns as the floor dries, check how much cleaner the label
              calls for before adding more.</p>
          </details>
        </section>

        <footer className={styles.footer}>
          <p>
            <strong>How we compared these products</strong> · Updated December 12, 2026<br />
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
