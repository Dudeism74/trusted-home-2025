"use client";

import { useRef, useState } from "react";
import { googleSaveUrl, makeICS, makeText, type Month, type Profile } from "./plan";
import s from "./calendar.module.css";

const calendars = ["Google Calendar", "Apple Calendar", "Outlook", "Amazon Alexa", "Other calendar"];
function saveFile(content: string, ext: "ics" | "txt") {
  const type = ext === "ics" ? "text/calendar" : "text/plain";
  const url = URL.createObjectURL(new Blob([content], { type: type + ";charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "THE-home-maintenance." + ext;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function Save({ months, profile }: { months: Month[]; profile: Profile }) {
  const [calendar, setCalendar] = useState(calendars[0]);
  const last = useRef({ key: "", uid: "" });
  const google = calendar === calendars[0] ? googleSaveUrl(months, profile) : null;

  function file() {
    const key = JSON.stringify(profile);
    if (last.current.key !== key) {
      const uid = Array.from(crypto.getRandomValues(new Uint8Array(16)),
        byte => byte.toString(16).padStart(2, "0")).join("");
      last.current = { key, uid };
    }
    saveFile(makeICS(months, profile, last.current.uid), "ics");
  }

  function save() {
    if (google) window.open(google, "_blank", "noopener,noreferrer");
    else file();
  }

  const help = [
    google ? "Google opens one monthly event with all 12 checklists in the notes. Check that it ends after 12 occurrences, then press Save."
      : "Your custom dates need 12 separate events. Save the file, then use Google Calendar’s Import & export on a computer.",
    "Open the calendar file, choose your Apple calendar and confirm all 12 events. On Mac, you can also use File → Import.",
    "Open the file in Outlook. On the web, choose Add calendar → Upload from file and select the calendar for all 12 events.",
    "Save the file and import it into a calendar linked to Alexa. Check the calendar is enabled in the Alexa app.",
    "Open or import the calendar file (.ics) in your app to add all 12 events together.",
  ][calendars.indexOf(calendar)];

  return <section className={s.save} id="save-calendar" aria-labelledby="save-title">
    <p className={s.kicker}>12 months · One event each month</p>
    <h2 id="save-title">Save your calendar</h2>
    <div className={s.saveRow}>
      <select aria-label="Choose your calendar" value={calendar} onChange={e => setCalendar(e.target.value)}>
        {calendars.map(c => <option key={c}>{c}</option>)}
      </select>
      <button type="button" className={s.primary} data-the-action={google ? "calendar_save" : "calendar_download"} onClick={save}>
        {google ? "Save to Google Calendar" : "Save 12 events (.ics)"}
      </button>
    </div>
    <p aria-live="polite">{help}</p>
    <div className={s.actions}>
      {google && <button type="button" data-the-action="calendar_download" onClick={file}>Get 12 separate events (.ics)</button>}
      {calendar === "Amazon Alexa" && <button type="button" data-the-action="calendar_text" onClick={() => saveFile(makeText(months, profile), "txt")}>Download text for Alexa+</button>}
      <button type="button" data-the-action="print" onClick={() => window.print()}>Print my plan</button>
    </div>
    <details>
      <summary>Tips for saving your plan</summary>
      <p>Save once to avoid duplicates. Choose alerts in your calendar app. Changes here won’t edit events you already saved.</p>
      <p>If Google doesn’t show a repeating event, close it without saving. Download the file and use Settings → Import &amp; export on a computer. Each event in the file has its own checklist and links.</p>
      {calendar === "Amazon Alexa" && <p>If your Alexa+ account supports file uploads, you can share the text plan with Amazon and ask Alexa to add the events. Review the proposed dates first.</p>}
    </details>
  </section>;
}
