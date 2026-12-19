import type { ProductKey, Profile } from "./plan";

type HomeSettings = Pick<Profile, "home" | "climate" | "equipment">;

// Keep these orders stable so historical reports retain their meaning.
const equipmentOrder = [
  "heat", "ac", "filter", "bath", "water", "dryer", "washer", "dish",
  "gutters", "sump", "chimney", "outdoor", "well", "septic", "garage", "fuel",
] as const;
const offerOrder = ["humidity", "alarm", "dryer", "temperature", "film"] as const;

function flags(order: readonly string[], selected: readonly string[]) {
  return order.map(key => selected.includes(key) ? "1" : "0").join("");
}

export function calendarMeasurement(
  settings: HomeSettings, defaults: HomeSettings, suggestions: readonly ProductKey[], optedIn: boolean,
) {
  if (optedIn !== true) return;
  const { home, climate, equipment } = settings;
  if (!["house", "condo", "rent"].includes(home) ||
      !["cold", "mild", "humid"].includes(climate) ||
      !Array.isArray(equipment) || !Array.isArray(suggestions)) return;

  const bits = flags(equipmentOrder, equipment);
  const unchanged = home === defaults.home && climate === defaults.climate &&
    bits === flags(equipmentOrder, defaults.equipment);
  return {
    profile: home + "-" + climate + "-" + bits,
    state: unchanged ? "default" : "edited",
    offers: flags(offerOrder, suggestions),
  };
}
