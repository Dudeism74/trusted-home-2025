"use client";

import { useState } from "react";
import { Worksheet, WorksheetFields } from "../components/worksheet";
import styles from "./fan-record.module.css";

const labels = ["Brand and full model suffix", "Replacement part number",
  "Width (in)", "Length (in)", "Depth (in)", "Duct diameter (in)"];
const blank = labels.map(() => "");
const checks = [
  "Check the complete model and suffix against the manufacturer's compatibility list.",
  "Compare all three housing dimensions and the required housing finish.",
  "Verify the part number, duct size and included pieces before ordering.",
];

export function FanRecord() {
  const [values, setValues] = useState(blank);
  return (
    <section className={styles.panel} id="fan-fit" aria-labelledby="fit-title" data-the-tool="fan-fit">
      <div className={styles.intro}>
        <div>
          <p className={styles.kicker}>Motor kit fit check</p>
          <h2 id="fit-title">Will the new motor fit?</h2>
          <p>Copy the full model from your records or a label photo. Measure the metal housing. The decorative grille can be wider than the box behind it.</p>
          <p>For example, the <a href="https://broan-nutone.com/en-us/accessory/s97015162">Broan-NuTone S97015162</a> fits listed models such as 678-G and 679-E with an 8 × 8¼ × 5¾ inch unpainted silver housing.</p>
          <p><strong>Black-painted housing?</strong> Broan rules out this kit even if all three measurements match. Check the full suffix on the label before ordering.</p>
          <p>Use existing documentation when possible. Have a professional check dimensions if access or electrical isolation is uncertain.</p>
        </div>
        <figure>
          <svg viewBox="0 0 340 255" role="img" aria-label="Fan housing seen at an angle. Width spans the front, length runs back along the side and depth is vertical. The example model suffix is G.">
            <g stroke="#111820" strokeWidth="2" strokeLinejoin="round">
              <path fill="white" d="M52 91L144 36H292L200 91Z"/>
              <path fill="#e0e7ea" d="M52 91H200V192H52Z"/>
              <path fill="#b9cdbb" d="M200 91L292 36V137L200 192Z"/>
              <path strokeWidth="1" d="M52 201v14m148-14v14M52 208h148M210 199l8 13m78-69 8 13m-90 49 86-55M27 91h15m-15 101h15M34 91v101"/>
              <rect x="74" y="116" width="103" height="54" rx="2" fill="#fff"/>
              <rect x="143" y="139" width="21" height="25" fill="#d7f34a" stroke="none"/>
            </g>
            <g fill="#111820" fontFamily="Arial, sans-serif" fontSize="15" fontWeight="bold" textAnchor="middle">
              <text x="126" y="231">Width</text>
              <text transform="translate(270 190) rotate(-32)">Length</text>
              <text transform="translate(23 142) rotate(-90)">Depth</text>
              <text x="126" y="132" fontSize="11">MODEL</text>
              <text x="126" y="158" fontSize="20" letterSpacing="3">678-G</text>
            </g>
          </svg>
          <figcaption>Example housing. Include the highlighted letter on the label.</figcaption>
        </figure>
      </div>
      <Worksheet title="Bathroom fan replacement worksheet" path="/bathroom-exhaust-fan-repair-or-replace#fan-fit"
        summary="Record the metal housing dimensions and check the manufacturer’s fit list. This sheet does not certify compatibility."
        rows={[...labels.map((s, i): [string, string] => [s, values[i]]), ["Housing finish", ""], ["Fit list or supplier notes", ""]]}
        checks={checks} reset={() => setValues(blank)}>
        <WorksheetFields labels={labels} values={values} update={setValues} />
      </Worksheet>
    </section>
  );
}
