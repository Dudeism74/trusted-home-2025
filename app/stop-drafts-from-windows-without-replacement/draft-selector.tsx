"use client";

import { useState } from "react";
import { Worksheet, WorksheetFields } from "../components/worksheet";
import styles from "./draft-selector.module.css";

const locations = [
  {
    id: "track",
    label: "Sliding side track",
    title: "Check the sliding seal",
    advice:
      "Match the existing seal if it fits into a slot. On a plain track with enough clearance, a V-strip can flex as the sash slides past. Thick foam in that path can make the window bind.",
    tip: "Measure each length of worn side seal. Two equal sides count as two edges.",
    x: 15, y: 30,
  },
  {
    id: "stop",
    label: "Top or bottom edge",
    title: "Check where the sash presses shut",
    advice:
      "Close the window gently on a strip of paper and compare the grip at several spots. If an even gap remains, match the factory seal or choose closed-cell foam tape rated for that gap. The latch should close easily.",
    tip: "Measure across the edge that presses shut. Count the top and bottom together only if they need the same seal and length.",
    x: 62, y: 10,
  },
  {
    id: "rail",
    label: "Where the sashes meet",
    title: "Check the lock before buying a seal",
    advice:
      "Raise the upper sash fully and lower the bottom sash. Lock the window and retest the center seam. If the rails line up and the seal is worn, match its profile. Added tape can push the rails apart.",
    tip: "Measure across the meeting rail once for each seal you are replacing. A shared seam often takes one strip.",
    x: 64, y: 50,
  },
  {
    id: "trim",
    label: "Trim against the wall",
    title: "Trace the fixed gap",
    advice:
      "A small, dry crack where interior trim meets the wall can take compatible caulk. A deeper gap between the window frame and wall framing may need closed-cell backer rod with sealant or low-expansion foam rated for windows and doors.",
    tip: "Stop if you see damp wood, rot or water stains. Check the water source first. Before disturbing painted trim in a pre-1978 home, address the risk of lead dust.",
    x: 91, y: 76,
  },
  {
    id: "glass",
    label: "Cold air near the glass",
    title: "Check for a cold pane",
    advice:
      "Hold a tissue beside the glass, then along the edges. If you feel cool air falling beside the pane and find no steady leak at a seam, try an insulating shade. Seasonal shrink film taped around the indoor frame can also trap a layer of air.",
    tip: "Choose film only where the window can stay closed for the season. Check that the tape suits the finish and keep every escape window easy to open.",
    x: 41, y: 71,
  },
] as const;

type Location = (typeof locations)[number];
type MovingJoint = Exclude<Location["id"], "trim" | "glass">;
type Measurement = { length: string; count: string; unit: "in" | "cm" };

const examples: Record<MovingJoint, Measurement> = {
  track: { length: "36", count: "2", unit: "in" },
  stop: { length: "30", count: "1", unit: "in" },
  rail: { length: "30", count: "1", unit: "in" },
};

const format = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });

function estimate(measurement: Measurement) {
  const { length, count, unit } = measurement;
  const size = Number(length);
  const edges = Number(count);
  const validSize = /^(?:\d+\.?\d*|\.\d+)$/.test(length.trim()) &&
    size > 0 && Number.isFinite(size);
  const validCount = /^\d+$/.test(count.trim()) && Number.isSafeInteger(edges) && edges > 0;
  const total = size * edges;
  const totalValid = total >= 0.0001 && total <= Number.MAX_SAFE_INTEGER;
  const imperial = unit === "in";
  const coverage = total / (imperial ? 12 : 100);
  const error = !validSize ? "Enter a positive length, using a decimal point for fractions."
    : !validCount ? "Enter a whole number of edges, starting at one."
    : !totalValid ? "Check the measurements and units. This total is outside the supported range."
    : "";

  return { size, edges, total, coverage, imperial, error, validSize, validCount };
}

function StripEstimate({ joint, measurement, update }: {
  joint: MovingJoint;
  measurement: Measurement;
  update: (next: Measurement) => void;
}) {
  const { length, count, unit } = measurement;
  const { size, edges, total, coverage, imperial, error, validSize, validCount } = estimate(measurement);
  function switchUnit() {
    const converted = imperial ? size * 2.54 : size / 2.54;
    update({
      ...measurement,
      unit: imperial ? "cm" : "in",
      length: validSize ? String(Number(converted.toFixed(6))) : length,
    });
  }

  return (
    <fieldset className={styles.estimate}>
      <legend>How much weatherstripping?</legend>
      <p className={styles.hint} id="draft-measure-tip">
        {locations.find((item) => item.id === joint)?.tip}
      </p>
      <div className={styles.fields}>
        <label>
          One edge
          <input type="text" data-the-field="calculator" inputMode="decimal" value={length}
            onChange={(event) => update({ ...measurement, length: event.target.value })}
            aria-invalid={!validSize} aria-describedby="draft-measure-tip draft-total" />
        </label>
        <label>
          Unit
          <select value={unit} onChange={switchUnit}>
            <option value="in">Inches</option>
            <option value="cm">cm</option>
          </select>
        </label>
        <label>
          Equal edges
          <input type="text" data-the-field="calculator" inputMode="numeric" value={count}
            onChange={(event) => update({ ...measurement, count: event.target.value })}
            aria-invalid={!validCount} aria-describedby="draft-measure-tip draft-total" />
        </label>
      </div>
      <output id="draft-total" aria-live="polite" aria-atomic="true"
        className={error ? styles.error : styles.total}>
        {error || (
          <>
            <strong>{coverage < 0.01 ? "< 0.01" : format.format(coverage)} {imperial ? "ft" : "m"}</strong>
            <span>{format.format(size)} {unit} × {edges} {edges === 1 ? "edge" : "edges"} = {format.format(total)} {unit}</span>
          </>
        )}
      </output>
      <p className={styles.small}>Replace the example measurements with yours. Allow extra for cuts and measure unequal edges separately.</p>
    </fieldset>
  );
}

export function DraftSelector() {
  const [selected, setSelected] = useState<Location>(locations[0]);
  const [measurements, setMeasurements] = useState(examples);
  const joint = selected.id;
  const moving = joint !== "trim" && joint !== "glass" ? joint : undefined;
  const m = moving && measurements[moving];
  const calc = m && estimate(m);
  const [notes, setNotes] = useState<Record<string, string[]>>({});
  const fields = ["Room and window", "Material or seal profile", "Gap or fit notes"];
  const values = notes[joint] ?? ["", "", ""];
  const example = moving && m === examples[moving];

  return (
    <section className={styles.selector} id="draft-selector" data-the-tool="window-draft"
      data-the-result={calc && !calc.error && !example ? "ready" : undefined} aria-labelledby="draft-heading">
      <p className={styles.kicker}>Double-hung windows</p>
      <h2 id="draft-heading">Where do you feel the draft?</h2>
      <p className={styles.intro}>Close and lock both sliding panels, called sashes. Choose a spot on the window or in the list.</p>
      <div className={styles.panel}>
        <div className={styles.picker}>
          <div className={styles.drawing} aria-hidden="true">
            <svg viewBox="0 0 200 300" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="9" y="9" width="182" height="278" fill="#fffefa" />
              <path d="M9 9 26 26 M191 9 174 26 M9 287 26 270 M191 287 174 270" />
              <rect x="23" y="23" width="154" height="250" fill="#d4dce8" />
              <rect x="30" y="30" width="140" height="240" fill="#fffefa" />
              <path d="M42 42H158V139H42Z M42 161H158V258H42Z"
                fill={joint === "glass" ? "#c4deff" : "#e2f1f5"} />
              <path d="M103 56 59 100 M107 64 71 100 M138 182 93 227 M142 190 106 226"
                stroke="white" strokeWidth="5" />
              <path d="M30 150H170" />
              <path d="M88 150v-6h24v6 M92 144v-3h16v3" fill="currentColor" />
              <path d="M4 287H196V295H4Z" fill="#fffefa" />
              <path stroke="var(--cobalt)" strokeWidth="5"
                d={{
                  track: "M30 32V268 M170 32V268",
                  stop: "M30 30H170 M30 270H170",
                  rail: "M30 150H170",
                  trim: "M9 287V9H191V287",
                  glass: "M44 44H156V137H44Z M44 163H156V256H44Z",
                }[joint]} />
            </svg>
            {locations.map((item, index) => (
              <label key={item.id} htmlFor={`draft-${item.id}`} className={styles.pin}
                style={{ left: `${item.x}%`, top: `${item.y}%` }} data-active={item.id === joint}>
                {index + 1}
              </label>
            ))}
          </div>
          <fieldset className={styles.choices}>
            <legend className={styles.srOnly}>Draft location</legend>
            {locations.map((item, index) => (
              <label key={item.id} className={styles.choice}>
                <input type="radio" id={`draft-${item.id}`} name="draft-location"
                  className={styles.srOnly} checked={joint === item.id}
                  onChange={() => setSelected(item)} aria-controls="draft-advice" />
                <span><b aria-hidden="true">{index + 1}</b>{item.label}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className={styles.result}>
          <div id="draft-advice" aria-live="polite" aria-atomic="true">
            <h3>{selected.title}</h3>
            <p>{selected.advice}</p>
            {(joint === "trim" || joint === "glass") && <p className={styles.check}>{selected.tip}</p>}
          </div>
          {joint !== "trim" && joint !== "glass" && (
            <StripEstimate joint={joint} measurement={measurements[joint]}
              update={(next) => setMeasurements({ ...measurements, [joint]: next })} />
          )}
        </div>
      </div>
      <p className={styles.note}><strong>Keep drainage slots and vents open.</strong> Check that each sash still moves and locks easily, and keep escape routes clear.</p>
      <Worksheet title="Window draft worksheet" path="/stop-drafts-from-windows-without-replacement#draft-selector"
        summary={selected.advice} disabled={!!calc?.error}
        rows={[
          ["Location", selected.label],
          ...fields.map((f, i): [string, string] => [f, values[i]]),
          ...(m && calc ? [
            [example ? "Example only" : "Measured edges", m.length + " " + m.unit + " × " + m.count],
            [example ? "Example total" : "Seal length", format.format(calc.coverage) + (calc.imperial ? " ft" : " m")],
            ["Extra length for cuts", ""],
          ] as [string, string][] : [["What I observed", ""]] as [string, string][]),
        ]}
        checks={[selected.tip,
          m ? "Use your own measurements. Measure unequal edges separately and allow for cuts." : "Confirm the cause before buying weatherstripping.",
          "Keep vents and drainage slots clear. Check that the sash moves and locks freely."]}
        reset={() => { setNotes({}); setMeasurements(examples); setSelected(locations[0]); }}>
        <p>Use one sheet for each location. Your notes stay with the selected spot while this page is open.</p>
        <WorksheetFields labels={fields} values={values} update={next => setNotes({ ...notes, [joint]: next })} />
      </Worksheet>
    </section>
  );
}
