import assert from "node:assert/strict";
import test from "node:test";
import { build, defaultProfile, equipment, productKeys } from "../app/home-maintenance-calendar/plan.ts";
import { calendarMeasurement } from "../app/home-maintenance-calendar/measurement.ts";

const today = new Date(2026, 11, 19, 12);
const defaults = defaultProfile(today);
const read = (changes, offers = productKeys) =>
  calendarMeasurement({ ...defaults, ...changes }, defaults, offers, true);

test("calendar measurement needs explicit permission and valid home categories", () => {
  for (const permission of [false, undefined, null, "yes", "true", 1]) {
    assert.equal(calendarMeasurement(defaults, defaults, productKeys, permission), undefined);
  }
  assert.equal(read({ home: "suspect input" }), undefined);
  assert.equal(read({ climate: ["cold"] }), undefined);
  assert.equal(read({ equipment: "washer" }), undefined);
});

test("all 16 equipment flags follow the planner's fixed order for each home type and climate", () => {
  const keys = Object.keys(equipment);
  assert.equal(keys.length, 16);
  for (let i = 0; i < 65536; i++) {
    const bits = i.toString(2).padStart(16, "0");
    const choices = keys.filter((_, index) => bits[index] === "1").reverse();
    assert.equal(read({ equipment: choices }).profile, "house-cold-" + bits);
  }
  for (const home of ["house", "condo", "rent"]) {
    for (const climate of ["cold", "mild", "humid"]) {
      assert.equal(read({ home, climate }).profile, [home, climate, "1111111110010000"].join("-"));
    }
  }
});

test("all 32 product sets have stable flags and reflect task exclusions", () => {
  for (let i = 0; i < 32; i++) {
    const bits = i.toString(2).padStart(5, "0");
    const offers = productKeys.filter((_, index) => bits[index] === "1").reverse();
    assert.equal(read({}, offers).offers, bits);
  }
  const profile = { ...defaults, excluded: ["2027-06:duct", "2027-01:drafts", "2027-09:windows"] };
  const months = build(profile, today);
  const offers = productKeys.filter(key => months.some(m => m.chosen.some(t => t.product === key)));
  assert.deepEqual(read(profile, offers), {
    profile: "house-cold-1111111110010000", state: "default", offers: "11010",
  });
});

test("dates, task edits and free text never enter the measurement or change default status", () => {
  const expected = { profile: "house-cold-1111111110010000", state: "default", offers: "11111" };
  assert.deepEqual(read({}), expected);
  assert.deepEqual(read({
    equipment: [...defaults.equipment].reverse(), start: "2027-04", time: "18", day: 4, week: -1,
    dates: { "2027-04": "2027-04-12" }, excluded: ["2027-07:moisture"],
    description: "Private description", address: "Private address",
  }), expected);
  assert.equal(read({ home: "rent" }).state, "edited");
  assert.equal(read({ climate: "humid" }).state, "edited");
  assert.deepEqual(read({ equipment: [...defaults.equipment, "sump"] }),
    { profile: "house-cold-1111111111010000", state: "edited", offers: "11111" });
  assert.deepEqual(read({ equipment: ["private", "ac", "dish", "well"] }, ["humidity", "private"]),
    { profile: "house-cold-0100000100001000", state: "edited", offers: "10000" });
});
