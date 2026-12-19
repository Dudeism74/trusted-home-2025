"use client";

import Link from "next/link";
import { useState } from "react";
import { cfmPerUnit, minimumCadr } from "./airflow";
import styles from "./room-calculator.module.css";

const dimensions = [
  ["length", "Length (ft)"],
  ["width", "Width (ft)"],
  ["height", "Ceiling height (ft)"],
] as const;
const exampleRoom = { length: "20", width: "15", height: "8" };
type Unit = keyof typeof cfmPerUnit;
const exampleRating = { value: "400", unit: "m³/h" as Unit };
const exampleTarget = "5";

function positive(value: number) {
  return Number.isFinite(value) && value > 0;
}

function rounded(value: number, digits = 0) {
  if (value < 10 ** -digits) return digits ? "<0.1" : "<1";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function RoomCalculator() {
  const [room, setRoom] = useState(exampleRoom);
  const [rating, setRating] = useState(exampleRating);
  const [unit, setUnit] = useState<Unit>(exampleRating.unit);
  const [sizing, setSizing] = useState(false);
  const [target, setTarget] = useState(exampleTarget);

  // Keep the last entered rating intact so switching units never compounds rounding.
  const cfm = Number(rating.value) * cfmPerUnit[rating.unit];
  const converted = cfm / cfmPerUnit[unit];
  const displayedRating = unit === rating.unit || !positive(converted)
    ? rating.value
    : String(Number(converted < 1 ? converted.toPrecision(2) : converted.toFixed(1)));
  const area = Number(room.length) * Number(room.width);
  const volume = area * Number(room.height);
  const rate = (cfm * 60) / volume;
  const required = sizing ? minimumCadr(volume, Number(target)) : null;
  const validFields = dimensions.every(([key]) => positive(Number(room[key])))
    && positive(Number(sizing ? target : rating.value));
  const validResult = positive(area) && positive(volume) && (sizing
    ? required !== null
    : [cfm, converted, rate].every(positive));

  return (
    <section className={styles.calculator} id="room-calculator" aria-labelledby="room-title" data-the-tool="room-calculator"
      data-the-result={validFields && validResult ? "ready" : undefined}>
      <div>
        <p className={styles.kicker}>Room calculator</p>
        <h2 id="room-title">How much clean air does your room need?</h2>
        <div className={styles.mode} role="radiogroup" aria-label="What do you want to calculate?">
          <label>
            <input type="radio" name="room-mode" checked={!sizing} onChange={() => setSizing(false)} />
            <span>Check a purifier</span>
          </label>
          <label>
            <input type="radio" name="room-mode" checked={sizing} onChange={() => setSizing(true)} />
            <span>Find required CADR</span>
          </label>
        </div>
        <p className={styles.intro}>
          {sizing
            ? "Enter your room dimensions and choose how many equivalent air changes per hour (eACH) you want from the purifier. The starting value of 5 is an example."
            : "Enter your room dimensions and the particle CADR on the purifier’s label. If you’re still shopping, choose “Find required CADR” above."}
        </p>
        <div className={styles.fields}>
          {dimensions.map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                type="number" data-the-field="calculator"
                inputMode="decimal"
                min="0"
                step="any"
                required
                value={room[key]}
                aria-invalid={!positive(Number(room[key]))}
                onChange={(event) => setRoom({ ...room, [key]: event.target.value })}
              />
            </label>
          ))}
        </div>
        {sizing ? (
          <label className={styles.target}>
            Target air changes per hour (eACH)
            <input type="number" inputMode="decimal" min="0" step="any" required
              data-the-field="calculator" value={target} aria-invalid={!positive(Number(target))}
              onChange={(event) => setTarget(event.target.value)} />
          </label>
        ) : (
          <div className={styles.rating}>
            <label>
              Particle CADR
              <input
                type="number" data-the-field="calculator"
                inputMode="decimal"
                min="0"
                step="any"
                required
                value={displayedRating}
                aria-invalid={!positive(Number(rating.value))}
                onChange={(event) => setRating({ value: event.target.value, unit })}
              />
            </label>
            <label>
              CADR unit
              <select value={unit} onChange={(event) => setUnit(event.target.value as Unit)}>
                <option value="m³/h">m³/h</option>
                <option value="CFM">CFM</option>
              </select>
            </label>
          </div>
        )}
        <button
          type="button"
          data-the-action="reset"
          className={styles.reset}
          onClick={() => {
            setRoom(exampleRoom);
            if (sizing) {
              setTarget(exampleTarget);
            } else {
              setRating(exampleRating);
              setUnit(exampleRating.unit);
            }
          }}
        >
          Reset to example
        </button>
      </div>
      <div className={styles.panel}>
        <div role="status" aria-atomic="true">
          {validFields && validResult ? (
            <>
              {required ? (
                <>
                  <p className={styles.kicker}>Minimum particle CADR</p>
                  <p className={styles.rate}><strong>{rounded(required.cfm)}</strong> CFM</p>
                  <p className={styles.metric}>or {rounded(required.metric)} m³/h</p>
                  <p>Look for at least this rating in the units on the box. Both values are rounded up.</p>
                </>
              ) : (
                <>
                  <p className={styles.kicker}>Estimated particle filtration</p>
                  <p className={styles.rate}><strong>{rounded(rate, 1)}</strong> eACH</p>
                  <p>Equivalent air changes per hour from the purifier alone.</p>
                </>
              )}
              <dl className={styles.summary}>
                <div><dt>Floor area</dt><dd>{rounded(area)} ft²</dd></div>
                <div><dt>Room volume</dt><dd>{rounded(volume)} ft³</dd></div>
                {sizing
                  ? <div><dt>Target</dt><dd>{target} eACH</dd></div>
                  : <div><dt>Particle CADR</dt><dd>{rounded(cfm)} CFM</dd></div>}
              </dl>
              <p className={styles.note}>
                {sizing
                  ? "For CFM, multiply room volume in cubic feet by your target eACH and divide by 60."
                  : "Multiply the CADR in CFM by 60 and divide by room volume in cubic feet."}
                {" "}Lower fan speeds and open doors can change the result.
              </p>
            </>
          ) : (
            <p className={styles.error}>
              {validFields
                ? "Check the size of the numbers and try again."
                : "Enter a number greater than zero in each highlighted field to see your estimate."}
            </p>
          )}
        </div>
        {!sizing && <p className={styles.example}>
          The example uses the 400 m³/h particle CADR published by Dreame.
          See how the <Link href="/guides/dreame-pm20">AirPursue PM20</Link> compares
          in smaller and larger rooms.
        </p>}
      </div>
    </section>
  );
}
