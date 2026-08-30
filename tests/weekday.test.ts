import test from "node:test";
import assert from "node:assert/strict";

import {
  addDays,
  formatIsoDate,
  listNext,
  nextWeekday,
  parseIsoDate,
  resolveWeekday,
  weekdayName,
} from "../src/weekday.ts";

test("round-trips a valid calendar date", () => {
  const date = parseIsoDate("2024-03-01");
  assert.equal(formatIsoDate(date), "2024-03-01");
  assert.equal(date.getUTCDay(), 5);
});

test("rejects malformed and impossible dates", () => {
  assert.throws(() => parseIsoDate("2024-3-1"), /expected YYYY-MM-DD/);
  assert.throws(() => parseIsoDate("2023-02-29"), /not a real calendar date/);
});

test("accepts short and long weekday names", () => {
  assert.equal(resolveWeekday("Fri"), 5);
  assert.equal(resolveWeekday(" friday "), 5);
  assert.equal(resolveWeekday("THURS"), 4);
  assert.throws(() => resolveWeekday("fryday"), /unknown weekday/);
});

test("maps indexes back to names with a guard", () => {
  assert.equal(weekdayName(0), "sunday");
  assert.equal(weekdayName(6), "saturday");
  assert.throws(() => weekdayName(7), /out of range/);
});

test("moves forward a full week when the start date matches", () => {
  const result = nextWeekday("2024-03-01", "fri");
  assert.equal(result.iso, "2024-03-08");
  assert.equal(result.daysAhead, 7);
  assert.equal(result.weekday, "friday");
});

test("keeps the start date when inclusive is set", () => {
  const result = nextWeekday("2024-03-01", "fri", { inclusive: true });
  assert.equal(result.iso, "2024-03-01");
  assert.equal(result.daysAhead, 0);
});

test("lands on the next calendar day for a one-day gap", () => {
  assert.equal(nextWeekday("2024-03-01", "sat").iso, "2024-03-02");
});

test("lists repeated matches a week apart", () => {
  const dates = listNext("2024-03-01", "mon", 3);
  assert.deepEqual(dates, ["2024-03-04", "2024-03-11", "2024-03-18"]);
  assert.throws(() => listNext("2024-03-01", "mon", 0), /between 1 and 52/);
});

test("addDays stays inside the UTC timeline", () => {
  assert.equal(formatIsoDate(addDays(parseIsoDate("2024-02-28"), 1)), "2024-02-29");
});
