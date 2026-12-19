import assert from "node:assert/strict";
import test from "node:test";
import { isValidEmailAddress } from "../app/lib/email-address.ts";
import { minimumCadr } from "../app/air-purifier-cadr-room-size-guide/airflow.ts";

test("room sizing rounds each required CADR up in its own units", () => {
  assert.deepEqual(minimumCadr(20 * 15 * 8, 5), { cfm: 200, metric: 340 });
  assert.deepEqual(minimumCadr(12 * 12 * 8, 4.5), { cfm: 87, metric: 147 });
  assert.equal(minimumCadr(8.3 * 15 * 8, 5).cfm, 83);
  assert.equal(minimumCadr(8.31 * 15 * 8, 5).cfm, 84);
});

test("room sizing suppresses invalid or overflowing results", () => {
  for (const bad of [0, -1, NaN, Infinity]) {
    assert.equal(minimumCadr(2400, bad), null);
    assert.equal(minimumCadr(bad, 5), null);
  }
  assert.equal(minimumCadr(1e300, 1e100), null);
});

test("email validation preserves accepted addresses and rejects malformed input", () => {
  for (const address of ["reader@example.com", "reader+news@sub.example.com"]) {
    assert.equal(isValidEmailAddress(address), true);
  }
  for (const address of ["", "reader", "reader@@example.com", "reader @example.com"]) {
    assert.equal(isValidEmailAddress(address), false);
  }
});

test("overlong adversarial email input is rejected before pattern evaluation", () => {
  assert.equal(isValidEmailAddress("!@!." + "!.".repeat(500_000) + " "), false);
  assert.equal(isValidEmailAddress("x".repeat(243) + "@example.com"), false);
  assert.equal(isValidEmailAddress("x".repeat(242) + "@example.com"), true);
});
