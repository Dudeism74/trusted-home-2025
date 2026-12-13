"use client";

import { useState } from "react";
import styles from "./guide.module.css";

const choices = [
  {
    floor: "A mix",
    id: "vertex",
    model: "Shark Vertex HZ2002",
    tip: "One head handles both surfaces. If your only rug is the trouble spot, see the carpet pick too.",
  },
  {
    floor: "Carpet",
    id: "intuition",
    model: "Kenmore Intuition BU4050",
    tip: "A powered brush helps loosen strands caught in the pile. The hair goes into a disposable bag.",
  },
  {
    floor: "Hard floors",
    id: "zing",
    model: "BISSELL Zing 2156A",
    tip: "Loose strands on tile, laminate or wood? A suction head without a spinning roller avoids brush wrap altogether.",
  },
];

export function VacuumPicker() {
  const [selected, select] = useState(choices[0]);
  return (
    <aside className={styles.picker} aria-labelledby="floor-question" data-the-tool="vacuum-picker">
      <h2 id="floor-question">Where does the hair collect?</h2>
      <div className={styles.choices} role="group" aria-labelledby="floor-question">
        {choices.map((choice) => (
          <button
            type="button"
            key={choice.id}
            aria-pressed={selected.id === choice.id}
            onClick={() => select(choice)}
          >
            {choice.floor}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true" className={styles.result}>
        <p>{selected.model}</p>
        <p>{selected.tip}</p>
        <a href={"#" + selected.id}>See why we chose it <span aria-hidden="true">↓</span></a>
      </div>
    </aside>
  );
}
