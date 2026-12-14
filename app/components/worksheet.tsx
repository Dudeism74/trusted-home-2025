"use client";

import { useEffect, useState, type ReactNode } from "react";
import "./worksheet.css";

type Row = [string, string | undefined];

export function Worksheet({
  title, path, rows, summary, checks, disabled = false, children, reset,
}: {
  title: string;
  path: string;
  rows: Row[];
  summary: string;
  checks: string[];
  disabled?: boolean;
  children?: ReactNode;
  reset?: () => void;
}) {
  const [feedback, setFeedback] = useState("");
  const url = "https://www.trustedhomeessentials.com" + path;
  useEffect(() => {
    const restore = () => document.body.removeAttribute("data-the-print");
    window.addEventListener("afterprint", restore);
    return () => {
      window.removeEventListener("afterprint", restore);
      restore();
    };
  }, []);

  async function share() {
    setFeedback("");
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("Worksheet link copied.");
    } catch {
      setFeedback(url);
    }
  }

  function print() {
    document.body.setAttribute("data-the-print", "worksheet");
    try {
      window.print();
    } catch {
      document.body.removeAttribute("data-the-print");
      setFeedback("Printing is unavailable in this browser.");
    }
  }

  return (
    <div className="the-sheet">
      <h3>{title}</h3>
      <p>Print a copy for the store or save it as a PDF. Share the link to start fresh without your entries.</p>
      {children}
      <div className="the-sheet-actions">
        <button type="button" onClick={print} data-the-action="print" disabled={disabled}>Print or save PDF</button>
        <button type="button" onClick={share} data-the-action="share">Share worksheet</button>
        {reset && <button type="button" data-the-action="reset" onClick={() => { reset(); setFeedback(""); }}>Clear worksheet</button>}
      </div>
      {disabled && <p>Correct the highlighted entries before printing.</p>}
      <div role="status" aria-live="polite" className="the-sheet-feedback">{feedback}</div>
      <div className="the-print-page">
        <header>THE &nbsp; / &nbsp; Trusted Home Essentials</header>
        <h2>{title}</h2>
        <p>{summary}</p>
        <dl>
          {rows.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value?.trim() || " "}</dd></div>
          ))}
        </dl>
        <h3>Before you buy</h3>
        <ul>{checks.map(item => <li key={item}>{item}</li>)}</ul>
        <footer>{url}</footer>
      </div>
    </div>
  );
}

export function WorksheetFields({ labels, values, update }: {
  labels: string[];
  values: string[];
  update: (next: string[]) => void;
}) {
  return (
    <div className="the-sheet-fields">
      {labels.map((label, i) => (
        <label key={label}>{label}
          <input type="text" data-the-field="worksheet" value={values[i]} autoComplete="off" maxLength={48}
            onChange={event => update(values.map((value, n) => i === n ? event.target.value : value))} />
        </label>
      ))}
    </div>
  );
}
