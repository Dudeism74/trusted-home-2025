// The planner works entirely from fixed choices. Free text never becomes calendar
// content, a URL parameter or a product recommendation.
export const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export const equipment: Record<string, string> = {
  heat: "Heating system", ac: "Air conditioning", filter: "HVAC filter",
  bath: "Bathroom fan", water: "Water heater", dryer: "Vented dryer",
  washer: "Washer", dish: "Dishwasher", gutters: "Gutters and drains",
  sump: "Sump pump", chimney: "Chimney", outdoor: "Outdoor taps",
  well: "Private well", septic: "Septic system", garage: "Garage door opener",
  fuel: "Stored fuel",
};

export const productKeys = ["humidity", "alarm", "dryer", "temperature", "film"] as const;
export type ProductKey = typeof productKeys[number];

export type Profile = {
  home: "house" | "condo" | "rent";
  climate: "cold" | "mild" | "humid";
  equipment: string[];
  start: string;
  week: number;
  day: number;
  time: string;
  dates: Record<string, string>;
  excluded: string[];
};

export type Task = { id: string; title: string; product?: ProductKey };
export type Month = {
  key: string;
  date: string;
  title: string;
  tasks: Task[];
  chosen: Task[];
};

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (d: Date) => d.getFullYear() + "-" + pad(d.getMonth() + 1);
const dayOf = (d: Date) => keyOf(d) + "-" + pad(d.getDate());
const eventTime = (time: string): "" | "09" | "13" | "18" =>
  time === "09" || time === "13" || time === "18" ? time : "";

export function defaultProfile(today: Date): Profile {
  return {
    home: "house",
    climate: "cold",
    equipment: ["heat", "ac", "filter", "bath", "water", "dryer", "washer", "dish", "gutters", "outdoor"],
    start: keyOf(new Date(today.getFullYear(), today.getMonth() + 1, 1, 12)),
    week: 1,
    day: 6,
    time: "",
    dates: {},
    excluded: [],
  };
}

export function routine(profile: Profile): string[] {
  const has = new Set(profile.equipment);
  const managed = profile.home !== "house";
  const list = [
    managed ? "Confirm monthly smoke and carbon monoxide alarm tests with management."
      : "Test smoke and carbon monoxide alarms monthly as directed by the manufacturer.",
    "Check for fresh leaks and damp spots.",
    managed ? "Confirm who handles monthly GFCI outlet tests."
      : "Follow the monthly test instructions for GFCI outlets, if present.",
  ];
  if (has.has("filter")) list.push(managed
    ? "Confirm who checks the HVAC filter during heavy use."
    : "Check the HVAC filter monthly during heavy use.");
  if (has.has("garage")) list.push(managed
    ? "Ask about monthly garage door reversal tests."
    : "Follow the garage door opener manual for the monthly reversal test.");
  if (has.has("dryer")) list.push("Clean the dryer's lint filter before every load.");
  if (managed) list.push("Report problems promptly and confirm responsibility before arranging work.");
  return list;
}

function seasonal(profile: Pick<Profile, "equipment" | "home" | "climate">) {
  const has = new Set(profile.equipment);
  const owner = profile.home === "house";
  const cold = profile.climate === "cold";
  const humid = profile.climate === "humid";
  const film = owner && cold ? "film" : undefined;
  const waterSystem = has.has("well") && has.has("septic") ? "well and septic system"
    : has.has("well") ? "well" : "septic system";
  const appliances = has.has("washer") && has.has("dish") ? "washer and dishwasher"
    : has.has("washer") ? "washer" : "dishwasher";

  function task(id: keyof ReturnType<typeof shortLabels>, title: string, product?: ProductKey): Task {
    return product ? { id, title, product } : { id, title };
  }
  function month(title: string, ...items: (Task | false)[]) {
    return { title, tasks: items.filter((item): item is Task => !!item) };
  }

  // The order matches the twelve month anchors on the maintenance checklist.
  // A service reminder prompts a check of the actual due date, never a default repair.
  return [
    month(cold ? "Drafts and winter airflow" : "Windows and indoor air",
      has.has("filter") && task("airflow", "Look for furniture or rugs blocking air vents."),
      cold && (has.has("heat") || has.has("dryer")) &&
        task("snow", "From ground level, look for outdoor vents blocked by snow or debris."),
      task("drafts", "Locate cold spots along window and door seams.", film),
      task("radon", owner ? "Review past radon results and arrange a test if the home has never had one."
        : "Ask management about the home's radon testing history.")),
    month("Moisture and plumbing",
      has.has("bath") && task("fan", owner ? "Confirm that the bathroom fan vents outdoors."
        : "Report weak fan airflow or lingering moisture."),
      task("condensation", "Check humidity where condensation keeps returning.", "humidity"),
      task("leaks", "Look for drips under sinks and around toilet bases.", "alarm"),
      has.has("water") && task("water-heater", owner ? "Check when professional water heater service is due."
        : "Ask who handles water heater service."),
      task("cords", "Look for damaged cords or discolored outlets. Stop using damaged equipment.")),
    month(has.has("gutters") || has.has("sump") ? "Rain and drainage" : "Spring planning",
      task("drainage", has.has("gutters") ? "From the ground, check where downspouts send rainwater."
        : "Look for signs of water entry after rain."),
      has.has("sump") && task("sump", owner ? "Review the sump pump test procedure in its manual before storm season."
        : "Ask when the sump pump was last tested."),
      has.has("ac") && task("cooling-service", owner ? "Check the schedule for professional cooling service."
        : "Confirm the cooling service schedule with management.")),
    month("Seals and water entry",
      has.has("ac") && task("ac", "Note any visible obstructions near the outdoor cooling unit."),
      task("seals", "Check for worn door seals and gaps around windows."),
      task("ceiling", "Look for new ceiling stains after rain.")),
    month("Faucets and water systems",
      cold && has.has("outdoor") && task("outdoor", "Check outdoor taps for leaks after local frost risk passes."),
      (has.has("well") || has.has("septic")) && task("water-service",
        (owner ? "Review service records for the " : "Ask about service records for the ") + waterSystem + "."),
      task("faucets", "Look for drips at faucets and supply connections.", "alarm"),
      task("toilet", "Listen for a toilet refilling between uses.")),
    month(has.has("dryer") ? "Dryer exhaust and storage" : "Storage and clearances",
      has.has("dryer") && task("duct", owner ? "Check when the dryer duct was last cleaned and whether service is due."
        : "Ask management when the dryer duct was last cleaned.", owner ? "dryer" : undefined),
      task("storage", "Look for boxes or paper stored too close to heat sources."),
      has.has("fuel") && task("fuel", "Check that portable fuel is stored safely outside living areas.")),
    month(has.has("ac") ? "Cooling and appliances" : "Refrigerator and freezer",
      task("temperature", "Review weekly refrigerator and freezer temperature checks.", "temperature"),
      has.has("ac") && task("airflow", "Note rooms with unusually weak cooling airflow."),
      (humid || has.has("ac")) && task("moisture", "Check for persistent moisture or high humidity.", "humidity")),
    month("Cords and appliances",
      task("cords", "Look for damaged appliance cords or loose plugs. Stop using damaged equipment."),
      (has.has("washer") || has.has("dish")) && task("hoses",
        "Look for dampness near the " + appliances + " without moving appliances.", "alarm"),
      has.has("dish") && task("dish", owner ? "Review dishwasher filter care in the manual."
        : "Ask who takes care of the dishwasher filter.")),
    month(has.has("heat") ? "Heating season and seals" : "Alarms and seals",
      has.has("heat") && task("heating", owner ? "Check the date of the next professional heating inspection."
        : "Ask when management will check the heat."),
      task("alarms", "Review carbon monoxide alarm placement and replacement dates."),
      task("windows", owner ? "Mark the window and door seams where air leaks in."
        : "Report worn window and door seals.", film)),
    month(cold ? "Colder weather prep" : "Fall home review",
      task("drainage", has.has("gutters") ? "From the ground, look for gutters and drains blocked by leaves."
        : "Check for damp spots around exterior doors after rain."),
      (has.has("heat") || has.has("chimney")) && task("inspection",
        "Confirm the professional inspection date for the " +
        (has.has("chimney") ? "chimney" : "heating system") + "."),
      cold && has.has("outdoor") && task("outdoor", owner ? "Plan protection for outdoor taps before the first local freeze."
        : "Ask who handles freeze protection for outdoor taps.")),
    month("Kitchen and clearances",
      task("heat", "Check clearances between heat sources and anything that can burn."),
      task("oven", "Note any oven performance issues before busy cooking days."),
      (has.has("dryer") || has.has("bath") || has.has("heat")) &&
        task("exhaust", "From ground level, look for blocked outdoor vents.")),
    month("Records and repairs",
      task("records", "Update alarm ages, model numbers and service dates."),
      task("damage", "Look room by room for water stains or other damage."),
      task("repairs", owner ? "Prioritize outstanding repairs and record follow-up dates."
        : "Follow up on unresolved maintenance requests.")),
  ];
}

// A fully equipped home includes every eligible product. Use this same list to
// validate incoming links so an arbitrary URL cannot select unrelated products.
export const allowedProducts: readonly (readonly ProductKey[])[] = seasonal({
  home: "house", climate: "cold", equipment: Object.keys(equipment),
}).map(({ tasks }) => productKeys.filter(key => tasks.some(t => t.product === key)));

// Work in local calendar days at noon to keep dates stable across DST boundaries.
function slot(year: number, month: number, week: number, weekday: number) {
  const d = new Date(year, month + (week === -1 ? 1 : 0), week === -1 ? 0 : 1, 12);
  const offset = week === -1 ? -((d.getDay() - weekday + 7) % 7)
    : (weekday - d.getDay() + 7) % 7 + (week - 1) * 7;
  d.setDate(d.getDate() + offset);
  return d;
}

export function build(profile: Profile, today: Date): Month[] {
  if (!Number.isFinite(today.getTime())) throw new RangeError("Invalid current date");
  const validStart = /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(profile.start);
  const start = validStart && profile.start >= keyOf(today) && profile.start < "9999"
    ? profile.start : keyOf(today);
  const [year, month] = start.split("-").map(Number);
  const week = [1, 2, 3, 4, -1].includes(profile.week) ? profile.week : 1;
  const day = Number.isInteger(profile.day) && profile.day >= 0 && profile.day <= 6 ? profile.day : 6;
  const time = eventTime(profile.time);
  const all = seasonal(profile);
  const excluded = new Set(profile.excluded);
  const future = (date: string) => date > dayOf(today)
    || (date === dayOf(today) && (!time || Number(time) > today.getHours()));
  const list: Month[] = [];
  // Only the first month can be skipped, when its selected date is already past.
  for (let index = month - 1; index < month + 12 && list.length < 12; index++) {
    const standard = slot(year, index, week, day);
    const key = keyOf(standard);
    const custom = profile.dates[key];
    // Reject dates such as February 31, overrides for a different month, and
    // anything outside the expected format before including it in the file.
    const date = custom && /^\d{4}-\d{2}-\d{2}$/.test(custom) && custom.startsWith(key + "-")
      && dayOf(new Date(custom + "T12:00:00")) === custom && future(custom)
      ? custom : dayOf(standard);
    if (!future(date)) continue;
    const { title, tasks } = all[standard.getMonth()];
    const chosen = tasks.filter(t => !excluded.has(key + ":" + t.id));
    list.push({ key, date, title, tasks, chosen });
  }
  return list;
}

const origin = "https://www.trustedhomeessentials.com";
const campaignPrefix = "utm_source=home_calendar&utm_medium=referral&utm_campaign=the_personal_planner&utm_content=";
function details(month: Month, profile: Profile) {
  const index = Number(month.key.slice(5)) - 1;
  const name = monthNames[index].toLowerCase();
  const tools = allowedProducts[index].filter(key => month.chosen.some(t => t.product === key));
  const campaign = campaignPrefix + name;
  const checklist = origin + "/home-maintenance-checklist?" + campaign + "#" + name;
  const suggestions = origin + "/home-maintenance-calendar?month=" + name + "&tools=" + tools.join(".")
    + "&" + campaign + "#suggested-products";
  const lines = [
    ...month.chosen.map(t => "• " + t.title),
    ...routine(profile).map(s => "• " + s),
    "",
    "Monthly checklist",
    checklist,
  ];
  if (tools.length) lines.push("", "Task instructions and optional tools", suggestions);
  lines.push("", "THE guides contain affiliate links. As an Amazon Associate I earn from qualifying purchases.");
  return {
    title: "Home check | " + (month.chosen.length ? month.title : "Monthly routine"),
    description: lines.join("\n"),
    url: tools.length ? suggestions : checklist,
  };
}

export function calendarEvents(months: Month[], profile: Profile) {
  const time = eventTime(profile.time);
  return months.map(month => {
    const end = new Date(month.date + "T12:00:00");
    end.setDate(end.getDate() + 1);
    return { ...details(month, profile), date: month.date, endDay: dayOf(end), time };
  });
}

// Google uses the same notes for each occurrence. Keep all twelve months readable
// in one calendar template without sending the reader's profile or any free text.
function shortLabels(profile: Profile) {
  const has = new Set(profile.equipment);
  return {
    airflow: "airflow", snow: "snow at vents", drafts: "drafts", radon: "radon history",
    fan: "bath fan", condensation: "humidity", leaks: "plumbing leaks",
    "water-heater": "water heater service", cords: "cords and plugs",
    drainage: has.has("gutters") ? "drainage" : "rain leaks",
    sump: "sump test", "cooling-service": "AC service", ac: "AC clearance",
    seals: "door and window seals", ceiling: "ceiling stains", outdoor: "outdoor taps",
    "water-service": has.has("well") && has.has("septic") ? "well and septic records"
      : has.has("well") ? "well records" : "septic records",
    faucets: "faucet drips", toilet: "running toilet", duct: "dryer duct service",
    storage: "storage near heat", fuel: "fuel storage", temperature: "fridge and freezer temps",
    moisture: "damp spots", hoses: has.has("washer") && has.has("dish") ? "appliance leaks"
      : has.has("washer") ? "washer leaks" : "dishwasher leaks",
    dish: "dishwasher filter", heating: "heating service", alarms: "CO alarm dates",
    windows: "air leaks", inspection: has.has("chimney") ? "chimney inspection" : "heating inspection",
    heat: "heat clearances", oven: "oven", exhaust: "exhaust vents", records: "service records",
    damage: "water damage", repairs: "repair follow-up",
  };
}

export function googleSaveUrl(months: Month[], profile: Profile): string | null {
  const { week, day } = profile;
  if (months.length !== 12 || ![1, 2, 3, 4, -1].includes(week) ||
      !Number.isInteger(day) || day < 0 || day > 6 || !/^\d{4}-(0[1-9]|1[0-2])$/.test(months[0].key)) return null;
  const [year, first] = months[0].key.split("-").map(Number);
  const available = seasonal(profile);
  const labels: Record<string, string> = shortLabels(profile);
  const tools = new Set<ProductKey>();
  const rows: string[] = [];
  for (const [i, month] of months.entries()) {
    const expected = slot(year, first - 1 + i, week, day);
    // A single Google recurrence cannot reproduce individual date changes.
    if (keyOf(expected) !== month.key || dayOf(expected) !== month.date) return null;
    const index = expected.getMonth();
    const chosen = available[index].tasks.filter(t => month.chosen.some(item => item.id === t.id));
    for (const task of chosen) if (task.product) tools.add(task.product);
    const checks = chosen.map(task => labels[task.id]).join(", ");
    rows.push(monthNames[index].slice(0, 3) + " - " + (checks || "monthly routine only"));
  }

  const checks = ["smoke and CO alarms", "leaks", "GFCI tests"];
  if (profile.equipment.includes("filter")) checks.push("HVAC filter");
  if (profile.equipment.includes("garage")) checks.push("garage door reversal test");
  const link = origin + (tools.size
    ? "/home-maintenance-calendar?month=year&tools=" + [...tools].join(".") + "&"
    : "/home-maintenance-checklist?") + campaignPrefix + "google";
  const notes = [
    profile.home === "house" ? "Follow equipment manuals." : "Report issues and confirm checks with management.",
    "Monthly checks include " + checks.join(", ") + ".",
    ...(profile.equipment.includes("dryer") ? ["Clean the lint filter before every load."] : []),
    "", ...rows, "", "THE guides include optional affiliate links.", link,
  ];

  const { time, date, endDay } = calendarEvents([months[0]], profile)[0];
  const start = date.replace(/-/g, "");
  const dates = time ? start + "T" + time + "0000/" + start + "T" + time + "3000"
    : start + "/" + endDay.replace(/-/g, "");
  const weekday = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"][day];
  const params = new URLSearchParams({
    action: "TEMPLATE", text: "Monthly home maintenance", dates,
    recur: "RRULE:FREQ=MONTHLY;COUNT=12;BYDAY=" + week + weekday,
    details: notes.join("\n"),
  });
  return "https://calendar.google.com/calendar/render?" + params;
}

function escapeText(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/\r\n?|\n/g, "\\n").replace(/[,;]/g, "\\$&");
}

// RFC 5545 lines are limited to 75 UTF-8 octets including the continuation space.
function fold(line: string) {
  const chunks: string[] = [];
  let fragment = "", bytes = 0;
  for (const ch of line) {
    const code = ch.codePointAt(0)!;
    const size = code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4;
    if (bytes + size > 75) {
      chunks.push(fragment);
      fragment = " ";
      bytes = 1;
    }
    fragment += ch;
    bytes += size;
  }
  return chunks.concat(fragment).join("\r\n");
}

export function makeICS(months: Month[], profile: Profile, uid: string, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const id = uid.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128) || stamp;
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Trusted Home Essentials//Home Calendar//EN",
    "CALSCALE:GREGORIAN", "X-WR-CALNAME:THE home maintenance",
  ];
  for (const { title, description, url, date, endDay, time } of calendarEvents(months, profile)) {
    const start = date.replace(/-/g, "");
    // Floating times follow the reader's local calendar. All-day DTEND is exclusive.
    lines.push(
      "BEGIN:VEVENT", "UID:" + id + "-" + date.slice(0, 7) + "@trustedhomeessentials.com", "DTSTAMP:" + stamp,
      time ? "DTSTART:" + start + "T" + time + "0000" : "DTSTART;VALUE=DATE:" + start,
      time ? "DTEND:" + start + "T" + time + "3000" : "DTEND;VALUE=DATE:" + endDay.replace(/-/g, ""),
      "TRANSP:TRANSPARENT", "SUMMARY:" + escapeText(title),
      "DESCRIPTION:" + escapeText(description), "URL:" + url, "END:VEVENT",
    );
  }
  return lines.concat("END:VCALENDAR").map(fold).join("\r\n") + "\r\n";
}

export function makeText(months: Month[], profile: Profile): string {
  const time = eventTime(profile.time);
  const when = time ? (Number(time) % 12) + (Number(time) > 12 ? " PM" : " AM") + " local time" : "All day";
  return months.map(month => {
    const { title, description } = details(month, profile);
    const date = new Date(month.date + "T12:00:00").toLocaleDateString("en-US", { dateStyle: "full" });
    return [title, date + " · " + when, description].join("\n");
  }).join("\n\n") + "\n";
}
