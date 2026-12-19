"use client";

import { useState, type ReactNode } from "react";
import { Worksheet, WorksheetFields } from "../components/worksheet";
import styles from "./page.module.css";

const barePrices = [
  "Kit with battery and charger",
  "Bare tool",
  "Battery and charger you still need",
];

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (cents: number) => usd.format(cents / 100);

function readCents(value: string) {
  const entry = value.trim();
  if (!/^(?:\d{1,7}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{0,2})?$/.test(entry)) return null;
  return Math.round(Number(entry.replaceAll(",", "")) * 100);
}

const kitPrices = ["Drill and impact driver kit", "Drill kit"];
const examplePrices = ["155", "110"];

export function KitComparison({ children }: { children: ReactNode }) {
  const [twoKits, setTwoKits] = useState(false);
  const [bareEntries, setBareEntries] = useState(["", "", ""]);
  const [kitEntries, setKitEntries] = useState(["", ""]);
  const [previous, setPrevious] = useState<{ twoKits: boolean; kitEntries: string[] } | null>(null);
  const exampleLoaded = previous && kitEntries.every((value, i) => value === examplePrices[i]);
  const showingExample = twoKits && exampleLoaded;
  const prices = twoKits ? kitPrices : barePrices;
  const entries = twoKits ? kitEntries : bareEntries;
  const setEntries = twoKits ? setKitEntries : setBareEntries;
  const prompt = twoKits
    ? "Compare the two kits below. Enter the combo price first, then the drill kit price. Check that both include the batteries and charger you need."
    : "Compare the same tool in two listings. If you already own a compatible battery and charger, enter $0 in the last box. Include only the pieces you still need.";
  const [notes, setNotes] = useState(["", "", ""]);
  const fields = ["Kit model and included tools", "Battery and charger I own", "Other items I still need"];
  const [kit, second, power = 0] = entries.map(readCents);
  const alternative = second === null || power === null ? null : second + power;
  const difference = kit === null || alternative === null ? null : alternative - kit;
  const invalid = entries.some((value) => value.trim() && readCents(value) === null);
  const verdict = invalid ? "Use positive dollar amounts or zero, with up to two decimal places."
    : difference === null ? (twoKits ? "Enter both prices to compare." : "Enter all three amounts to compare.")
    : difference === 0 ? "Both options cost the same."
    : twoKits ? (difference > 0 ? "The combo saves " + money(difference) + "."
      : "The impact driver adds " + money(-difference) + " to the cost.")
    : difference > 0 ? "The kit saves " + money(difference) + "."
    : "Buying separately saves " + money(-difference) + ".";

  return (
    <section id="compare-cost" data-the-tool="cordless-kit"
      data-the-result={difference !== null ? "ready" : undefined} aria-labelledby="kit-heading" className={styles.calculator}>
      <div>
        <p className={styles.eyebrow}>Cost calculator</p>
        <h2 id="kit-heading">Is the kit worth it?</h2>
        <label className={styles.compareMode}>
          What are you comparing?
          <select value={twoKits ? "kits" : "bare"} onChange={event => setTwoKits(event.target.value === "kits")}>
            <option value="bare">Kit vs. bare tool</option>
            <option value="kits">Drill kit vs. combo</option>
          </select>
        </label>
        <p>{prompt}</p>
        <div className={styles.exampleActions}>
          <button type="button" data-the-action="example" onClick={() => {
            if (!exampleLoaded) setPrevious({ twoKits, kitEntries });
            setTwoKits(true);
            setKitEntries(examplePrices);
          }}>Load $45 example</button>
          {previous && (
            <button type="button" data-the-action="reset" onClick={() => {
              setTwoKits(previous.twoKits);
              setKitEntries(previous.kitEntries);
              setPrevious(null);
            }}>Restore my prices</button>
          )}
        </div>
        {showingExample && (
          <p className={styles.exampleNote}>The $110 drill kit includes a $70 drill and $40 for the battery and charger. These are example prices.</p>
        )}
      </div>
      <div className={styles.prices}>
        {prices.map((label, index) => (
          <label key={label}>
            <span>{label}</span>
            <span className={styles.dollars}>
              <span aria-hidden="true">$</span>
              <input
                type="text"
                data-the-field="calculator"
                inputMode="decimal"
                autoComplete="off"
                aria-label={label + " in US dollars"}
                placeholder="0.00"
                maxLength={14}
                value={entries[index]}
                aria-invalid={!!entries[index].trim() && readCents(entries[index]) === null}
                onChange={(event) => {
                  const value = event.target.value.replace(/^\s*\$\s*/, "");
                  setEntries((current) => current.map((old, i) => i === index ? value : old));
                }}
              />
            </span>
          </label>
        ))}
        <div className={styles.totals} role="status" aria-atomic="true">
          <p>{twoKits ? "Combo" : "Kit"} <strong>{kit === null ? "—" : money(kit)}</strong></p>
          <p>{twoKits ? "Drill kit" : "Separate items"} <strong>{alternative === null ? "—" : money(alternative)}</strong></p>
          <p>{verdict}</p>
        </div>
        <button type="button" data-the-action="reset" onClick={() => setEntries(prices.map(() => ""))}>Clear prices</button>
      </div>
      {children}
      <Worksheet title="Cordless tool buying worksheet" path="/essential-cordless-power-tools-diyers#compare-cost"
        summary={showingExample ? "Example prices. " + verdict : difference === null ? prompt : verdict}
        rows={[
          ...fields.map((f, i): [string, string] => [f, notes[i]]),
          ...entries.map(readCents).map((p, i): [string, string] => [prices[i], p === null ? "" : money(p)]),
          ...(twoKits ? [] : [["Separate items total", alternative === null ? "" : money(alternative)]] as [string, string][]),
          [twoKits ? "Extra cost of the combo" : "Extra cost to buy the kit", difference === null ? "" : money(Math.max(0, -difference))],
          ["My choice and why", ""],
        ]}
        checks={["Match the exact tool model and battery platform across both listings.",
          "Compare the included batteries, charger and accessories.",
          "If the kit adds a second tool, decide whether the next job justifies the difference."]}
        disabled={invalid} reset={() => {
          setPrevious(null);
          setNotes(["", "", ""]);
          setKitEntries(["", ""]);
          setBareEntries(["", "", ""]);
        }}>
        <WorksheetFields labels={fields} values={notes} update={setNotes} />
      </Worksheet>
    </section>
  );
}
