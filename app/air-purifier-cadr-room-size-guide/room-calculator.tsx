"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./room-calculator.module.css";

const dimensions = [
  ["length", "Length (ft)"],
  ["width", "Width (ft)"],
  ["height", "Ceiling height (ft)"],
] as const;
const exampleRoom = { length: "20", width: "15", height: "8" };
const cfmPerUnit = { "m³/h": 1 / (60 * 0.3048 ** 3), CFM: 1 };
type Unit = keyof typeof cfmPerUnit;
const exampleRating = { value: "400", unit: "m³/h" as Unit };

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

  // Keep the last entered rating intact so switching units never compounds rounding.
  const cfm = Number(rating.value) * cfmPerUnit[rating.unit];
  const converted = cfm / cfmPerUnit[unit];
  const displayedRating = unit === rating.unit || !positive(converted)
    ? rating.value
    : String(Number(converted < 1 ? converted.toPrecision(2) : converted.toFixed(1)));
  const area = Number(room.length) * Number(room.width);
  const volume = area * Number(room.height);
  const rate = (cfm * 60) / volume;
  const validFields = dimensions.every(([key]) => positive(Number(room[key])))
    && positive(Number(rating.value));
  const validResult = [area, volume, cfm, converted, rate].every(positive);

  return (
    <section className={styles.calculator} id="room-calculator" aria-labelledby="room-title" data-the-tool="room-calculator"
      data-the-result={validFields && validResult ? "ready" : undefined}>
      <div>
        <p className={styles.kicker}>Room calculator</p>
        <h2 id="room-title">How fast can a purifier clean your room?</h2>
        <p className={styles.intro}>
          Enter your room dimensions in feet and the particle CADR on the purifier’s
          label. Switching units converts the rating for you.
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
        <button
          type="button"
          data-the-action="reset"
          className={styles.reset}
          onClick={() => {
            setRoom(exampleRoom);
            setRating(exampleRating);
            setUnit(exampleRating.unit);
          }}
        >
          Reset to example
        </button>
      </div>
      <div className={styles.panel}>
        <div role="status" aria-atomic="true">
          {validFields && validResult ? (
            <>
              <p className={styles.kicker}>Estimated particle filtration</p>
              <p className={styles.rate}><strong>{rounded(rate, 1)}</strong> eACH</p>
              <p>Equivalent air changes per hour from the purifier alone.</p>
              <dl className={styles.summary}>
                <div><dt>Floor area</dt><dd>{rounded(area)} ft²</dd></div>
                <div><dt>Room volume</dt><dd>{rounded(volume)} ft³</dd></div>
                <div><dt>Particle CADR</dt><dd>{rounded(cfm)} CFM</dd></div>
              </dl>
              <p className={styles.note}>
                Multiply the CADR in CFM by 60 and divide by room volume in cubic feet.
                Lower fan speeds and open doors can change the result.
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
        <p className={styles.example}>
          The example uses the 400 m³/h particle CADR published by Dreame.
          See how the <Link href="/guides/dreame-pm20">AirPursue PM20</Link> compares
          in smaller and larger rooms.
        </p>
      </div>
    </section>
  );
}
