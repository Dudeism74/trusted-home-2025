import Link from "next/link";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { JsonLd } from "../components/json-ld";
import { pageMetadata } from "../lib/page-metadata";
import { SITE_URL } from "../lib/products";
import { allowedProducts, monthNames, productKeys } from "./plan";
import { Suggestions } from "./suggestions";
import Planner from "./planner";
import s from "./calendar.module.css";

const path = "/home-maintenance-calendar";
const title = "Personalized 12-Month Home Maintenance Calendar";
const description = "Build a free home maintenance calendar for your climate, equipment and schedule. Edit monthly tasks, print your plan or add it to your calendar. No signup.";

export const metadata = pageMetadata({ path, title, description });

type Params = Record<string, string | string[] | undefined>;

export default async function CalendarPage({ searchParams }: { searchParams: Promise<Params> }) {
  const query = await searchParams;
  const index = monthNames.findIndex(name => name.toLowerCase() === query.month);
  const requested = typeof query.tools === "string" ? query.tools.split(".") : [];
  const annual = query.month === "year";
  const matched = (annual ? productKeys : allowedProducts[index] ?? []).filter(k => requested.includes(k));
  const returning = (annual || index >= 0) && matched.length > 0;
  const name = annual ? "Year" : monthNames[index];
  return (
    <main className={s.page}>
      <SiteHeader />
      <JsonLd data={{
        "@context":"https://schema.org", "@type":"WebApplication",
        name: title, description, url: SITE_URL + path,
        applicationCategory: "LifestyleApplication", operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        isAccessibleForFree: true,
      }} />
      <div className={s.shell}>
        {returning ? <div className={s.returning}>
          <p className={s.kicker}>Your home maintenance calendar</p>
          <h1>{annual ? "Your monthly home checks" : name + " home checks"}</h1>
          <p>Start with the checks you scheduled. Use what you already have and only buy a tool if it solves a problem.</p>
          <Link className={s.textLink} href={annual ? "/home-maintenance-checklist" : "/home-maintenance-checklist#" + name.toLowerCase()}>
            {annual ? "Browse instructions by month" : "See all " + name + " instructions"} →
          </Link>
          <Suggestions keys={matched} month={name} />
          <Link className={s.textLink} href={path}>Build a new calendar →</Link>
        </div> : <>
          <div className={s.hero}>
            <div>
              <p className={s.kicker}>Free planner · No signup</p>
              <h1>Home maintenance calendar</h1>
              <p>Choose your equipment and a day that works for you. Get 12 monthly checklists you can edit, print or add to your calendar.</p>
            </div>
            <svg aria-hidden="true" viewBox="0 0 272 158" stroke="currentColor" strokeWidth="4.7" strokeLinejoin="round" strokeLinecap="round" fill="none">
              <path stroke="#c2cdd5" strokeWidth="1.5" d="M20 30h232M20 57h232M20 84h232M20 111h232M20 138h232M44 16v126M71 16v126M98 16v126M125 16v126M152 16v126M179 16v126M206 16v126M233 16v126"/>
              <path d="M32 75v60h128V75L96 22Z" fill="white"/><path d="m18 86 78-67 76 67" strokeWidth="8"/><path d="M51 82h29v27H51z" fill="#76ccc8"/><path d="M99 79h34v56H99z" fill="#1947db"/><path d="M13 136h237"/>
              <g transform="rotate(8 195 87)"><rect x="147" y="45" width="100" height="92" rx="9" fill="#101c2a"/><rect x="141" y="39" width="100" height="92" rx="9" fill="#fff"/><path d="M141 62V47q0-8 9-8h82q9 0 9 8v15Z" fill="#d9f14e"/><path d="M164 32v14M216 32v14"/><path d="m166 98 15 14 32-35" stroke="#1746d5" strokeWidth="10"/></g>
            </svg>
          </div>
          <Planner initialDate={new Date().toISOString()} />
          <noscript>Enable JavaScript to customize your schedule or use the printable checklist below.</noscript>
        </>}
        <aside className={s.tail}>
          <h2>Plan for your home and local conditions</h2>
          <p>Adapted from the <Link href="/home-maintenance-checklist">monthly checklist and its sources</Link>. The schedule assumes US seasons. Adjust for local weather, equipment manuals and who handles the work. Address urgent issues immediately. Leave hazardous work to qualified professionals.</p>
          <p>The planner resets when you reload. <Link href="/privacy">How we handle your information</Link></p>
        </aside>
      </div>
      <SiteFooter />
    </main>
  );
}
