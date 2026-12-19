import Link from "next/link";
import { GuideOffer } from "../components/guide-offer";
import { calendarProducts } from "../lib/guide-products";
import type { ProductKey } from "./plan";
import s from "./calendar.module.css";

const options: Record<ProductKey, { check: string; product: string; first: string; limit: string }> = {
  humidity: {
    check: "Check persistent condensation", product: "ThermoPro TP50 indoor hygrometer",
    first: "Note when windows fog up and whether moisture clears after ventilation. A meter can help compare rooms over time.",
    limit: "A humidity reading alone cannot identify the source of a leak.",
  },
  alarm: {
    check: "Watch for slow leaks", product: "Basement Watchdog BWD-HWA water alarm",
    first: "Use a flashlight to check for drips, swollen cabinet panels or a damp floor. Investigate active leaks promptly.",
    limit: "This battery-powered alarm sounds locally. It cannot shut off water or send a phone alert.",
  },
  dryer: {
    check: "Review dryer vent cleaning", product: "Gardus LintEater Pro RLE208 kit",
    first: "Check the last cleaning date and the appliance manual. Confirm the duct material, diameter, length and bends before considering a kit.",
    limit: "Leave damaged, blocked or inaccessible ducts to a professional. Stop using a dryer with damaged venting.",
  },
  temperature: {
    check: "Check the fridge and freezer", product: "CDN FG80 refrigerator/freezer thermometer",
    first: "Check the appliance temperature weekly. Use a thermometer in each compartment you want to monitor.",
    limit: "It measures air temperature. It is not a food probe or a temperature alarm.",
  },
  film: {
    check: "Locate a window draft", product: "3M Indoor Window Insulator Kit, five-window pack",
    first: "Latch the window and compare airflow near the glass and along the seams with a strip of tissue. Measure the frame inside the tape lines.",
    limit: "Use film only on compatible, dry surfaces. Keep escape windows and ventilation openings clear.",
  },
};

export function Suggestions({ keys, month }: { keys: readonly ProductKey[]; month?: string }) {
  return <section className={s.products} id="suggested-products" aria-labelledby="suggestions-title">
    <div className={s.productHead}>
      <p className={s.kicker}>{month && month !== "Year" ? month + " tasks" : "From your selected tasks"}</p>
      <h2 id="suggestions-title">Suggested products</h2>
      {keys.length ? <p>These are optional tools. You can use the calendar for free. As an Amazon Associate I earn from qualifying purchases. <Link href="/affiliate-disclosure">Affiliate disclosure</Link></p>
        : <p>No optional products match these checks. You can complete your plan without shopping.</p>}
    </div>
    {keys.map(k => {
      const item = options[k];
      const { tag, models: { product: asin } } = calendarProducts[k];
      return <article id={"tool-" + k} key={k} className={s.product}>
        <div><h3>{item.check}</h3><p>{item.first}</p><p><strong>{item.product}</strong> · {item.limit}</p></div>
        <GuideOffer guide="calendar" href={"https://www.amazon.com/dp/" + asin + "/ref=nosim?tag=" + tag}
          productName={item.product} amazonAsin={asin} affiliateTag={tag}
          placementId={"calendar-" + (month?.toLowerCase() ?? "planner") + "-" + k}
          className={s.offer}>View on Amazon (paid link)</GuideOffer>
      </article>;
    })}
  </section>;
}
