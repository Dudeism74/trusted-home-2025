import assert from "node:assert/strict";
import test from "node:test";
import {
  allowedProducts, build, calendarEvents, defaultProfile, equipment, googleSaveUrl, makeICS, makeText, monthNames, routine,
} from "../app/home-maintenance-calendar/plan.ts";

const today = new Date(2026, 11, 19, 12);
const base = defaultProfile(today);
const full = { ...base, equipment: Object.keys(equipment) };
const unfold = text => text.replaceAll("\r\n ", "");
const events = (profile, plan = build(profile, today)) => unfold(makeICS(plan, profile, "abc", today))
  .split("BEGIN:VEVENT\r\n").slice(1);

test("next year includes 40 seasonal checks for a fully equipped cold-climate house", () => {
  const plan = build(full, today);
  assert.equal(plan.length, 12);
  assert.equal(plan[0].date, "2027-01-02");
  assert.equal(plan[11].date, "2027-12-04");
  assert.equal(plan.flatMap(m => m.chosen).length, 40);
  assert.equal(new Set(plan.flatMap(m => m.tasks.map(t => m.key + ":" + t.id))).size, 40);
  assert.match(routine(full).join(" "), /before every load/);
  assert.deepEqual(allowedProducts, [
    ["film"], ["humidity", "alarm"], [], [], ["alarm"], ["dryer"],
    ["humidity", "temperature"], ["alarm"], ["film"], [], [], [],
  ]);
  assert.equal(plan[8].chosen.some(t => t.product === "film"), true);
});

test("first through fourth and last weekdays include leap day and roll into the next year", () => {
  for (const week of [1, 2, 3, 4, -1]) {
    for (let day = 0; day <= 6; day++) {
      const plan = build({ ...base, start: "2027-10", week, day }, today);
      assert.equal(plan.at(-1).key, "2028-09");
      for (const m of plan) {
        const date = new Date(m.date + "T12:00:00");
        assert.equal(date.getDay(), day);
        if (week === -1) {
          date.setDate(date.getDate() + 7);
          assert.notEqual(date.getMonth() + 1, Number(m.key.slice(5)));
        } else {
          assert.equal(Math.ceil(date.getDate() / 7), week);
        }
      }
      if (week === -1 && day === 2) assert.equal(plan[4].date, "2028-02-29");
    }
  }
});

test("skip stale slots but keep a future edit in the current month", () => {
  const december = { ...base, start: "2026-12", week: 3 };
  assert.equal(build(december, today)[0].date, "2026-12-19");
  assert.equal(build({ ...december, time: "09" }, today)[0].key, "2027-01");
  assert.equal(build({ ...december, time: "13" }, today)[0].date, "2026-12-19");
  const custom = { ...december, week: 1, dates: {
    "2026-12": "2026-12-23", "2027-01": "2027-02-03", "2027-02": "2027-02-29",
  }};
  const plan = build(custom, today);
  assert.deepEqual(plan.slice(0, 3).map(m => m.date), ["2026-12-23", "2027-01-02", "2027-02-06"]);
  assert.equal(plan.length, 12);
  assert.equal(build({ ...base, start: "2020-01", day: 8, week: 0 }, today)[0].date, "2027-01-02");
  assert.throws(() => build(base, new Date(NaN)), RangeError);
});

test("responsibility, climate and equipment change tasks and linked suggestions", () => {
  for (const home of ["rent", "condo"]) {
    const profile = { ...full, home };
    const plan = build(profile, today);
    assert.match(plan[5].chosen[0].title, /management/);
    assert(!plan.some(m => m.chosen.some(t => t.product === "dryer" || t.product === "film")));
    assert.match(routine(profile).join(" "), /responsibility/);
  }
  const simple = { ...base, equipment: [], climate: "mild" };
  const plain = build(simple, today);
  assert(plain.every(m => m.chosen.length > 0));
  assert.doesNotMatch(makeText(plain, simple), /dryer|dishwasher|washer|septic|freez[ei] protection|garage|sump|tools=film/i);
  assert(!plain[6].chosen.some(t => t.product === "humidity"));
  assert(build({ ...simple, climate: "humid" }, today)[6].chosen.some(t => t.product === "humidity"));
  assert(!makeText(build({ ...simple, equipment: ["well"] }, today), simple).includes("septic"));
});

test("both formats link to the exact month, filter excluded tools and keep affiliate destinations on THE", () => {
  const plan = build(full, today);
  const text = makeText(plan, full);
  const ics = events(full);
  assert.equal(ics.length, 12);
  for (const result of [text, ...ics]) {
    assert.doesNotMatch(result, /amazon\.com|amzn\.to|amzn\.com|[?&]tag=|B0[A-Z0-9]{8}|profile=|equipment=/i);
    assert.match(result, /affiliate links/);
    for (const link of result.matchAll(/https?:\/\/[^\s\\]+/g)) {
      assert.equal(new URL(link[0]).hostname, "www.trustedhomeessentials.com");
    }
  }
  for (const [i, event] of ics.entries()) {
    const month = monthNames[i].toLowerCase();
    assert.match(event, new RegExp("home-maintenance-checklist\\?.*#" + month));
    const link = new URL(event.match(/^URL:(.+)$/m)[1]);
    assert.equal(link.searchParams.get("utm_source"), "home_calendar");
    assert.equal(link.searchParams.get("utm_campaign"), "the_personal_planner");
    assert.equal(link.searchParams.get("utm_content"), month);
    assert(text.includes(link.href));
    if (allowedProducts[i].length) {
      assert.equal(link.pathname, "/home-maintenance-calendar");
      assert.equal(link.searchParams.get("tools"), allowedProducts[i].join("."));
      assert.equal(link.hash, "#suggested-products");
    } else {
      assert.equal(link.pathname, "/home-maintenance-checklist");
      assert(!event.includes("tools="));
    }
  }
  const noAlarm = { ...full, excluded: ["2027-02:leaks"] };
  assert.match(events(noAlarm)[1], /month=february&tools=humidity&/);
  assert.doesNotMatch(events(noAlarm)[1], /humidity\.alarm|around toilet bases/);
  const none = { ...full, excluded: plan[1].tasks.map(t => "2027-02:" + t.id) };
  const routineOnly = events(none)[1];
  assert.match(routineOnly, /Monthly routine/);
  assert.doesNotMatch(routineOnly, /tools=|suggested-products/);
  assert.match(routineOnly, /carbon monoxide alarms/);
});

test("one-time calendar saves match the iCalendar file for every month and time choice", () => {
  const unescapeText = value => value.replace(/\\n/g, "\n").replace(/\\([\\,;])/g, "$1");
  for (const time of ["", "09", "13", "18"]) {
    const profile = { ...full, time, dates: { "2027-12": "2027-12-31" }, excluded: ["2027-02:leaks"] };
    const months = build(profile, today);
    const entries = calendarEvents(months, profile);
    const ics = events(profile, months);
    assert.equal(entries.length, 12);
    assert.equal(entries[11].endDay, "2028-01-01");
    for (const [i, entry] of entries.entries()) {
      assert.equal(entry.time, time);
      assert.equal(entry.date, months[i].date);
      assert.equal(entry.title, unescapeText(ics[i].match(/^SUMMARY:(.+)$/m)[1]));
      assert.equal(entry.description, unescapeText(ics[i].match(/^DESCRIPTION:(.+)$/m)[1]));
      assert.equal(entry.url, ics[i].match(/^URL:(.+)$/m)[1]);
      const day = entry.date.replaceAll("-", "");
      const end = entry.endDay.replaceAll("-", "");
      assert(ics[i].includes(time ? "DTSTART:" + day + "T" + time + "0000" : "DTSTART;VALUE=DATE:" + day));
      assert(ics[i].includes(time ? "DTEND:" + day + "T" + time + "3000" : "DTEND;VALUE=DATE:" + end));
    }
  }
});

test("Google quick save uses the actual first date and only offers a matching 12-month recurrence", () => {
  const weekdays = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  for (const week of [1, 2, 3, 4, -1]) {
    for (const [day, code] of weekdays.entries()) {
      const profile = { ...base, week, day, time: "18", start: "2027-10" };
      const months = build(profile, today);
      const url = new URL(googleSaveUrl(months, profile));
      assert.equal(url.origin + url.pathname, "https://calendar.google.com/calendar/render");
      assert.equal(url.searchParams.get("action"), "TEMPLATE");
      const date = months[0].date.replaceAll("-", "");
      assert.equal(url.searchParams.get("dates"), date + "T180000/" + date + "T183000");
      assert.equal(url.searchParams.get("recur"), "RRULE:FREQ=MONTHLY;COUNT=12;BYDAY=" + week + code);
      assert(url.searchParams.get("details").includes("\nOct - "));
    }
  }
  const lastFriday = { ...base, week: -1, day: 5, start: "2027-12" };
  assert.equal(new URL(googleSaveUrl(build(lastFriday, today), lastFriday)).searchParams.get("dates"),
    "20271231/20280101");
  const stale = { ...base, start: "2026-12" };
  assert.equal(new URL(googleSaveUrl(build(stale, today), stale)).searchParams.get("dates"), "20270102/20270103");
  const changed = { ...base, dates: { "2027-10": "2027-10-15" } };
  assert.equal(googleSaveUrl(build(changed, today), changed), null);
  const months = build(base, today);
  assert.equal(googleSaveUrl(months.slice(1), base), null);
  assert.equal(googleSaveUrl(months.toReversed(), base), null);
});

test("Google notes are compact, use only selected labels and link once to THE", () => {
  for (const home of ["house", "condo", "rent"]) {
    for (const climate of ["cold", "mild", "humid"]) {
      for (const start of monthNames.map((_, i) => "2027-" + String(i + 1).padStart(2, "0"))) {
        const profile = { ...full, home, climate, start, week: -1, time: "13" };
        const url = googleSaveUrl(build(profile, today), profile);
        assert(url.length < 1900);
        const notes = new URL(url).searchParams.get("details");
        assert.equal(notes.match(/^[A-Z][a-z]{2} - .+$/gm).length, 12);
        assert.equal(notes.match(/https?:\/\//g).length, 1);
        assert.match(notes, /affiliate links/);
        assert.doesNotMatch(notes, /amazon\.com|amzn\.to|[?&]tag=|undefined|equipment=|profile=/i);
        if (home !== "house") assert.match(notes, /management/);
      }
    }
  }
  const months = build(full, today);
  const notesFor = plan => new URL(googleSaveUrl(plan, full)).searchParams.get("details");
  const all = notesFor(months);
  assert.match(all, /month=year&tools=film\.humidity\.alarm\.dryer\.temperature&utm_source=home_calendar/);
  assert.match(all, /utm_medium=referral&utm_campaign=the_personal_planner&utm_content=google/);
  const selected = months.map(m => ({ ...m, chosen: m.chosen.filter(t => t.product !== "alarm") }));
  selected[3].chosen[0].title = "Attacker-supplied text";
  const filtered = notesFor(selected);
  assert.doesNotMatch(filtered, /plumbing leaks|faucet drips|appliance leaks|Attacker/);
  assert.match(filtered, /tools=film\.humidity\.dryer\.temperature&/);
  const none = notesFor(months.map(m => ({ ...m, chosen: [] })));
  assert.match(none, /https:\/\/www\.trustedhomeessentials\.com\/home-maintenance-checklist\?utm_source=/);
  assert.doesNotMatch(none, /tools=|month=year|snow at vents/);
  assert.equal(none.match(/monthly routine only/g).length, 12);
});

test("iCalendar output preserves UTF-8, folds lines at 75 bytes and formats timed and all-day entries", () => {
  const allDay = { ...full, dates: { "2027-12": "2027-12-31" } };
  const calendar = makeICS(build(allDay, today), allDay, "my-plan", today);
  assert(calendar.endsWith("END:VCALENDAR\r\n"));
  assert.doesNotMatch(calendar, /(?<!\r)\n|\r(?!\n)/);
  assert(calendar.split("\r\n").every(line => Buffer.byteLength(line, "utf8") <= 75));
  const content = unfold(calendar);
  assert.equal(new Set(content.match(/^UID:.*$/gm)).size, 12);
  assert.match(content, /DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101/);
  assert.match(content, /DESCRIPTION:• /);
  assert.match(content, /\\n• /);
  assert.match(content, /\\,/);
  assert.equal((content.match(/TRANSP:TRANSPARENT/g) || []).length, 12);
  const timed = { ...full, time: "13" };
  assert.match(events(timed)[0], /DTSTART:20270102T130000\r\nDTEND:20270102T133000/);
  assert.match(makeText(build(timed, today), timed), /Saturday, January 2, 2027 · 1 PM local time/);
  const malicious = { ...full, time: "09\r\nATTENDEE:bad", dates: { "2027-02": "2027-02-28\r\nATTENDEE:bad" } };
  assert.doesNotMatch(unfold(makeICS(build(malicious, today), malicious, "abc\r\nATTENDEE:bad")), /ATTENDEE:/);
});
