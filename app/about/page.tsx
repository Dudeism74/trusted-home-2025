import Link from "next/link";
import { pageMetadata } from "../lib/page-metadata";
import { JsonLd } from "../components/json-ld";
import { SITE_URL, SITE_NAME } from "../lib/products";
import { InfoPage } from "../components/info-page";

export const metadata = pageMetadata({
  path: "/about",
  title: "About",
  description:
    "Meet Jim and learn how an electromechanical and industrial maintenance mindset shapes Trusted Home Essentials troubleshooting and buying guidance.",
});

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="Who is behind the site"
      title="About Trusted Home Essentials"
      intro="Practical troubleshooting and buying guidance built around a maintenance mindset: identify the symptom, isolate the cause, and replace only what the evidence points to."
    >
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        name: "About " + SITE_NAME,
        url: SITE_URL + "/about",
        mainEntity: {
          "@type": "Person",
          "@id": SITE_URL + "/about#jim",
          name: "Jim",
          url: SITE_URL + "/about",
          jobTitle: "Industrial maintenance technician",
        },
      }} />
      <section id="jim">
        <h2>Jim, industrial maintenance technician and site editor</h2>
        <p>
          I work in electromechanical and industrial maintenance. That work trains
          you to treat symptoms as clues instead of jumping directly to
          replacement. Separate the mechanical and electrical possibilities, check
          the simple failure modes first, verify the operating condition, and then
          decide what actually needs service. Trusted Home Essentials applies that
          same troubleshooting mindset to ordinary homeowner problems.
        </p>
        <p>
          For examples of how I apply that process at home, see the{" "}
          <Link href="/whirlpool-oven-igniter-glows-but-wont-heat">photographed Whirlpool oven diagnosis</Link>
          {" "}and the{" "}
          <Link href="/pre-service-home-hvac-water-heater-inspection">pre-service home equipment inspection</Link>.
        </p>
        <p>
          I also publish{" "}
          <a
            href="https://www.trustedtravelessentials.com/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              textDecoration: "underline",
              textUnderlineOffset: "3px",
              fontWeight: 700,
            }}
          >
            Trusted Travel Essentials <span aria-hidden="true">↗</span>
          </a>
          , a separate site where Anne and I share firsthand travel stories,
          original photographs, and practical trip-planning perspective.
        </p>
      </section>
      <section>
        <h2>The troubleshooting method</h2>
        <p>
          I wrote out the failure-mode-first process I use to keep a diagnosis from
          turning into parts swapping. It covers symptom definition, safety
          boundaries, functional blocks, discriminating tests, one-change-at-a-time
          repairs, and final verification. <Link href="/diagnostic-method">Use the
          maintenance troubleshooting method and printable worksheet</Link>.
        </p>
      </section>
      <section>
        <h2>Questions and corrections</h2>
        <p>Have a question about a guide or a detail that needs correcting? <Link href="/contact">Contact Jim</Link>.</p>
      </section>
      <section>
        <h2>What this site does</h2>
        <p>
          The {" "}
          <Link
            href="/troubleshooting"
            style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}
          >
            troubleshooting library
          </Link>{" "}
          starts with the failure mode and uses current technical guidance to
          narrow the likely causes. {" "}
          <Link
            href="/guides"
            style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}
          >
            Product buying guides
          </Link>{" "}
          come second. When buying is the right answer, important specifications
          are traced to current primary sources and translated into practical fit,
          limitations, upkeep, and compatibility checks.
        </p>
      </section>
      <section>
        <h2>Where the limits matter</h2>
        <p>
          Industrial maintenance experience does not turn every residential repair
          into a do it yourself job. Electrical, fuel gas, refrigerant, structural,
          water damage, code, and other safety critical work can require qualified
          professionals. Manufacturer instructions, applicable codes, and safe
          isolation procedures take priority over a general troubleshooting guide.
        </p>
      </section>
      <section>
        <h2>What this site does not pretend</h2>
        <p>
          We do not invent hands on product experience, copy customer reviews as
          our own, or assign a test result that was never measured. A product guide
          that has not been hands on tested says so directly. Technical reasoning
          is also separated from sourced facts so readers can see what is known and
          what is an editorial conclusion.
        </p>
      </section>
      <section>
        <h2>How the site is supported</h2>
        <p>
          Trusted Home Essentials uses affiliate links in some buying guides. If a
          reader follows one of those links and makes a qualifying purchase, the
          site may earn a commission. That does not change the price paid by the
          reader and does not turn a repairable problem into a shopping
          recommendation.
        </p>
      </section>
    </InfoPage>
  );
}
