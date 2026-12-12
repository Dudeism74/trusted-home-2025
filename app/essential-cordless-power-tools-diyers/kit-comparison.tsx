"use client";

import { useState } from "react";
import styles from "./page.module.css";

const prices = [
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

export function KitComparison() {
  const [entries, setEntries] = useState(["", "", ""]);
  const [kit, bare, power] = entries.map(readCents);
  const separate = bare === null || power === null ? null : bare + power;
  const difference = kit === null || separate === null ? null : separate - kit;
  const invalid = entries.some((value) => value.trim() && readCents(value) === null);

  return (
    <section id="compare-cost" aria-labelledby="kit-heading" className={styles.calculator}>
      <div>
        <p className={styles.eyebrow}>Cost calculator</p>
        <h2 id="kit-heading">Is the kit worth it?</h2>
        <p>
          Compare the same tool in two listings. If you already own a compatible
          battery and charger, enter $0 in the last box. Include only the pieces
          you still need.
        </p>
        <p>
          If a kit includes a second tool, the price difference tells you what
          you would pay extra for it, or how much the bundle saves.
        </p>
      </div>
      <div className={styles.prices}>
        {prices.map((label, index) => (
          <label key={label}>
            <span>{label}</span>
            <span className={styles.dollars}>
              <span aria-hidden="true">$</span>
              <input
                type="text"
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
          <p>Kit <strong>{kit === null ? "—" : money(kit)}</strong></p>
          <p>Separate items <strong>{separate === null ? "—" : money(separate)}</strong></p>
          <p>{invalid ? "Use positive dollar amounts or zero, with up to two decimal places."
            : difference === null ? "Enter all three amounts to compare."
            : difference === 0 ? "Both options cost the same."
            : difference > 0 ? "The kit saves " + money(difference) + "."
            : "Buying separately saves " + money(-difference) + "."}</p>
        </div>
        <button type="button" onClick={() => setEntries(["", "", ""])}>Clear prices</button>
      </div>
    </section>
  );
}
