"use client";

import { useState } from "react";
import styles from "./guide.module.css";

export function PadEstimator() {
  const [sessions, setSessions] = useState(2);
  const [pads, setPads] = useState(1);
  const weekly = sessions * pads;
  return (
    <section className={styles.estimator} id="pad-use" aria-labelledby="pad-title" data-the-tool="pad-estimator" data-the-result="ready">
      <div>
        <p className={styles.label}>Refill calculator</p>
        <h2 id="pad-title">How many pads would you use?</h2>
        <p>Count a fresh pad each time you start or swap one out.</p>
        <div className={styles.controls}>
          <label>
            Cleanings per week
            <select data-the-field="calculator" value={sessions} onChange={(e) => setSessions(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 7].map(n => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label>
            Pads per cleaning
            <select data-the-field="calculator" value={pads} onChange={(e) => setPads(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6].map(n => <option key={n}>{n}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className={styles.result} aria-live="polite" aria-atomic="true">
        <p><strong>{weekly * 52}</strong> disposable pads per year</p>
        <p>{weekly} per week × 52 weeks, including any starter pads.</p>
        <p>
          With washable pads and one laundry day a week, you’d need{" "}
          <b>{weekly} clean {weekly === 1 ? "pad" : "pads"}</b> to cover the same routine.
        </p>
      </div>
    </section>
  );
}
