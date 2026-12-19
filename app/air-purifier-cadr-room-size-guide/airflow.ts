export const cfmPerUnit = { "m³/h": 1 / (60 * 0.3048 ** 3), CFM: 1 };

// Discard floating point noise such as 83.00000000000001 before rounding up.
function wholeRating(value: number) {
  return Math.ceil(Number(value.toPrecision(15)));
}

export function minimumCadr(volumeFt3: number, targetEach: number) {
  if (volumeFt3 <= 0 || targetEach <= 0) return null;
  const cfm = volumeFt3 * targetEach / 60;
  const metric = cfm / cfmPerUnit["m³/h"];
  if (!Number.isFinite(metric) || !(cfm > 0)) return null;
  // Calculate both requirements before rounding either unit for the label.
  return { cfm: wholeRating(cfm), metric: wholeRating(metric) };
}
