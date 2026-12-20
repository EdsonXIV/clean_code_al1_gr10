import { describe, expect, it } from "vitest";
import { SystemClock } from "../../../src/infrastructure/clock/SystemClock";

const YEAR_DIGITS = 4;
const MONTH_DAY_DIGITS = 2;
const MONTH_INDEX_OFFSET = 1;

function formatLocalIso(date: Date): string {
  const year = String(date.getFullYear()).padStart(YEAR_DIGITS, "0");
  const month = String(date.getMonth() + MONTH_INDEX_OFFSET).padStart(MONTH_DAY_DIGITS, "0");
  const day = String(date.getDate()).padStart(MONTH_DAY_DIGITS, "0");
  return `${year}-${month}-${day}`;
}

describe("Code review domain", () => {
  describe("SystemClock", () => {
    it("reports today as the server's local calendar date", () => {
      const clock = new SystemClock();

      expect(clock.today().toIsoString()).toBe(formatLocalIso(new Date()));
    });

    it("returns a calendar day formatted as YYYY-MM-DD", () => {
      const clock = new SystemClock();

      expect(clock.today().toIsoString()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });
});
