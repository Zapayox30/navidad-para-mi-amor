import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { calendarDuration } from "../src/utils/calendar-duration.js";

test("counts complete calendar years, months and remaining days", () => {
  assert.deepEqual(
    calendarDuration(new Date(2024, 0, 15), new Date(2025, 2, 17, 12, 34, 56)),
    { years: 1, months: 2, days: 2, hours: 12, minutes: 34, seconds: 56 },
  );
});

test("clamps month-end anniversaries instead of overflowing into the next month", () => {
  assert.deepEqual(
    calendarDuration(new Date(2023, 0, 31), new Date(2023, 1, 28, 23, 59, 59)),
    { years: 0, months: 1, days: 0, hours: 23, minutes: 59, seconds: 59 },
  );
});

test("handles leap-day anniversaries", () => {
  assert.deepEqual(
    calendarDuration(new Date(2024, 1, 29), new Date(2025, 2, 1)),
    { years: 1, months: 0, days: 1, hours: 0, minutes: 0, seconds: 0 },
  );
});

test("counts local clock hours correctly over a daylight-saving transition", () => {
  const helperUrl = new URL("../src/utils/calendar-duration.js", import.meta.url).href;
  const script = `import assert from "node:assert/strict"; import { calendarDuration } from "${helperUrl}"; assert.deepEqual(calendarDuration(new Date(2024, 2, 9), new Date(2024, 2, 10, 3)), { years: 0, months: 0, days: 1, hours: 2, minutes: 0, seconds: 0 });`;
  execFileSync(process.execPath, ["--input-type=module", "--eval", script], {
    env: { ...process.env, TZ: "America/New_York" },
  });
});

test("does not show a counter when the configured relationship date is in the future", () => {
  assert.equal(calendarDuration(new Date(2027, 0, 1), new Date(2026, 11, 31)), null);
});
