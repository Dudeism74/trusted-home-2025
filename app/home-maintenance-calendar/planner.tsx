"use client";

import { useState, useSyncExternalStore } from "react";
import Assistant from "./assistant";
import { calendarMeasurement } from "./measurement";
import { useCalendarObserver } from "./observer";
import { build, defaultProfile, equipment, monthNames, productKeys, routine, type Profile } from "./plan";
import { Save } from "./save";
import { Suggestions } from "./suggestions";
import s from "./calendar.module.css";

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const exterior = ["gutters", "sump", "chimney", "outdoor", "well", "septic", "garage", "fuel"];
const pad = (n: number) => String(n).padStart(2, "0");
const localDate = (d: Date) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
const dateOf = (value: string) => new Date(value + "T12:00:00");
const label = (date: string) => dateOf(date).toLocaleDateString("en-US", { month: "long", year: "numeric" });
const toggle = (list: string[], key: string) => list.includes(key) ? list.filter(k => k !== key) : [...list, key];
const noChanges = () => () => {};

export default function Planner({ initialDate }: { initialDate: string }) {
  // Use the same wall clock for server output and hydration. Initialize the
  // interactive planner once with the reader's local calendar date and time.
  const local = useSyncExternalStore(noChanges, () => true, () => false);
  return <Form key={String(local)} initialDate={local ? undefined : initialDate} />;
}

function Form({ initialDate }: { initialDate?: string }) {
  const [today] = useState(() => initialDate ? new Date(initialDate.slice(0, 19)) : new Date());
  const [defaults] = useState(() => defaultProfile(today));
  const [profile, setProfile] = useState(defaults);
  const [shareSettings, setShareSettings] = useState(false);
  const [reset, setReset] = useState(0);
  const [open, setOpen] = useState(["0"]);
  const months = build(profile, today);
  const basics = routine(profile);
  const suggestions = productKeys.filter(key => months.some(m => m.chosen.some(t => t.product === key)));
  const measurement = calendarMeasurement(profile, defaults, suggestions, shareSettings);
  const offersCode = measurement ? "p" + measurement.offers : undefined;
  const calendarRef = useCalendarObserver(measurement?.profile, measurement?.state, offersCode);
  const first = months[0], last = months[11];
  const slots = Array.from({ length: 13 }, (_, i) =>
    localDate(new Date(today.getFullYear(), today.getMonth() + i, 1, 12)));
  const earliest = new Date(today);
  if (profile.time && Number(profile.time) <= today.getHours()) earliest.setDate(today.getDate() + 1);
  const minDate = localDate(earliest);

  function change(values: Partial<Profile>) {
    setProfile(p => ({ ...p, ...values }));
  }

  return <div ref={calendarRef} data-the-tool="home-maintenance-calendar"
    data-calendar-profile={measurement?.profile} data-calendar-state={measurement?.state}
    data-calendar-offers={offersCode}>
    <div className={s.grid}>
      <section className={s.controls} aria-labelledby="settings">
        <div className={s.row}>
          <h2 id="settings">About your home</h2>
          <button type="button" className={s.textLink} onClick={() => {
            setShareSettings(false);
            setProfile(defaults);
            setOpen(["0"]);
            setReset(n => n + 1);
          }}>Reset</button>
        </div>
        <Assistant key={reset} onApply={values => change({
          home: values.home ?? profile.home, climate: values.climate ?? profile.climate,
          equipment: values.equipment,
        })} />
        <div className={s.pair}>
          <label>Home type
            <select value={profile.home} onChange={e => {
              const home = e.target.value as Profile["home"];
              change({ home, equipment: home === "house" ? profile.equipment
                : profile.equipment.filter(key => !exterior.includes(key)) });
            }}>
              <option value="house">Homeowner</option>
              <option value="condo">Condo / HOA</option>
              <option value="rent">Renter</option>
            </select>
          </label>
          <label>Climate
            <select value={profile.climate} onChange={e => change({ climate: e.target.value as Profile["climate"] })}>
              <option value="cold">Freezing winters</option>
              <option value="mild">Mild winters</option>
              <option value="humid">Warm and humid</option>
            </select>
          </label>
        </div>
        <fieldset className={s.equipment}>
          <legend>What do you use?</legend>
          <p>Keep only the items you want to check.</p>
          <div className={s.checks}>
            {Object.entries(equipment).map(([key, name]) => <label key={key}>
              <input type="checkbox" checked={profile.equipment.includes(key)}
                onChange={() => change({ equipment: toggle(profile.equipment, key) })} />
              {name}
            </label>)}
          </div>
        </fieldset>
        <label className={s.permission}>
          <input type="checkbox" autoComplete="off" data-the-field="calendar-consent"
            checked={shareSettings} onChange={e => setShareSettings(e.target.checked)} />
          <span>
            <strong>Help improve product suggestions (optional)</strong>
            Share my home type, climate and equipment choices with Google Analytics
            to see which plans I review, which products I see and which Amazon links I click.
            My written description stays on this device.
          </span>
        </label>
        <fieldset className={s.schedule}>
          <legend>Choose a monthly date</legend>
          <div className={s.pair}>
            <label>Start month
              <select value={profile.start} onChange={e => change({ start: e.target.value })}>
                {slots.map(date => <option key={date} value={date.slice(0, 7)}>{label(date)}</option>)}
              </select>
            </label>
            <label>Local time
              <select value={profile.time} onChange={e => change({ time: e.target.value })}>
                <option value="">All day</option><option value="09">9 AM</option>
                <option value="13">1 PM</option><option value="18">6 PM</option>
              </select>
            </label>
            <label>Week
              <select value={profile.week} onChange={e => change({ week: Number(e.target.value), dates: {} })}>
                {["First", "Second", "Third", "Fourth", "Last"].map((week, i) =>
                  <option key={week} value={i === 4 ? -1 : i + 1}>{week}</option>)}
              </select>
            </label>
            <label>Day
              <select value={profile.day} onChange={e => change({ day: Number(e.target.value), dates: {} })}>
                {days.map((day, index) => <option key={day} value={index}>{day}</option>)}
              </select>
            </label>
          </div>
          <p>{first.key !== profile.start ? "That date has passed. Your plan starts next month. " : ""}
            {Object.keys(profile.dates).length ? "Changing the week or day resets custom dates." : "Open a month to move an individual date."}</p>
        </fieldset>
        <a className={s.jump} href="#save-calendar">Go to save options ↓</a>
      </section>

      <section className={s.preview} aria-labelledby="preview">
        <div className={s.previewHead}>
          <div>
            <p className={s.kicker}>Your 12-month plan</p>
            <h2 id="preview" aria-live="polite">{label(first.date)} – {label(last.date)}</h2>
          </div>
          <a className={s.primary} href="#save-calendar">Save plan ↓</a>
        </div>
        <details className={s.routine}>
          <summary>Included every month · {basics.length} routine checks</summary>
          <ul>{basics.map(item => <li key={item}>{item}</li>)}</ul>
        </details>
        <div className={s.row}>
          <p>Uncheck tasks to leave them out.</p>
          <button className={s.textLink} type="button" onClick={() =>
            setOpen(open.length === 12 ? [] : months.map((_, i) => String(i)))}>
            {open.length === 12 ? "Close all" : "Open all"}
          </button>
        </div>
        {months.map((m, i) => {
          const date = dateOf(m.date);
          const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 12);
          const expanded = open.includes(String(i));
          const day = days[date.getDay()].slice(0, 3);
          const name = monthNames[date.getMonth()];
          return <article key={m.key} className={s.month}>
            <h3>
              <button type="button" aria-expanded={expanded} aria-controls={"tasks-" + m.key}
                onClick={() => setOpen(toggle(open, String(i)))}>
                <span className={s.stamp}>{name.slice(0, 3)}<b>{date.getDate()}</b></span>
                <span><small>{day} · {name} {date.getFullYear()}</small>
                  {m.chosen.length ? m.title : "Monthly routine"}</span>
                <span className={s.count}>{m.chosen.length} of {m.tasks.length}</span>
                <span className={s.plus} aria-hidden="true">{expanded ? "−" : "+"}</span>
              </button>
            </h3>
            <div id={"tasks-" + m.key} hidden={!expanded} className={s.taskList}>
              {m.tasks.map(t => {
                const key = m.key + ":" + t.id;
                return <label key={key}>
                  <input type="checkbox" checked={!profile.excluded.includes(key)}
                    onChange={() => change({ excluded: toggle(profile.excluded, key) })} />
                  {t.title}
                </label>;
              })}
              <div className={s.dateRow}>
                <label>Move date
                  <input type="date" aria-label={"Date for " + name} value={m.date}
                    min={minDate > m.key + "-01" ? minDate : m.key + "-01"} max={localDate(end)}
                    onChange={e => {
                      const value = e.target.value;
                      if (value && e.target.validity.valid) change({ dates: { ...profile.dates, [m.key]: value } });
                    }} />
                </label>
                {m.chosen.some(t => t.product) && <a className={s.textLink} href="#suggested-products">Suggested products ↓</a>}
              </div>
            </div>
          </article>;
        })}
      </section>
    </div>
    <Save months={months} profile={profile} />
    <Suggestions keys={suggestions} />
    <div className={s.paper}>
      <h2>My home maintenance calendar</h2>
      <p>Trusted Home Essentials · {label(first.date)} – {label(last.date)} · {profile.time ? Number(profile.time) + ":00 local time" : "All day"}</p>
      <h3>Routine checks</h3>
      <ul>{basics.map(item => <li key={item}>{item}</li>)}</ul>
      {months.map(m => <section key={m.key}>
        <h3>{dateOf(m.date).toLocaleDateString("en-US", { dateStyle: "full" })}</h3>
        <ul><li>Complete the routine checks.</li>{m.chosen.map(t => <li key={t.id}>{t.title}</li>)}</ul>
      </section>)}
      <p>www.trustedhomeessentials.com/home-maintenance-checklist</p>
    </div>
  </div>;
}
