import { describe, expect, it } from "vitest";
import { CalendarDay } from "../../../src/domain/time/CalendarDay";
import { InvalidCalendarDayError } from "../../../src/domain/errors/domainErrors";

describe("Code review domain", () => {
  describe("CalendarDay", () => {
    it("round-trips a valid ISO date", () => {
      const day = CalendarDay.fromIsoString("2026-12-20");

      expect(day.toIsoString()).toBe("2026-12-20");
    });

    it("rejects a malformed ISO date", () => {
      expect(() => CalendarDay.fromIsoString("20-12-2026")).toThrow(InvalidCalendarDayError);
    });

    it("rejects a day that does not exist in its month", () => {
      expect(() => CalendarDay.fromIsoString("2026-02-30")).toThrow(InvalidCalendarDayError);
    });

    it("rejects an out-of-range month", () => {
      expect(() => CalendarDay.of(2026, 13, 1)).toThrow(InvalidCalendarDayError);
    });

    it("rejects a two-digit year", () => {
      expect(() => CalendarDay.fromIsoString("0026-01-01")).toThrow(InvalidCalendarDayError);
    });

    it("rolls over to the next month when adding days", () => {
      const day = CalendarDay.fromIsoString("2026-01-30");

      expect(day.plusDays(3).toIsoString()).toBe("2026-02-02");
    });

    it("rolls over to the next year when adding days", () => {
      const day = CalendarDay.fromIsoString("2026-12-31");

      expect(day.plusDays(1).toIsoString()).toBe("2027-01-01");
    });

    it("rolls back to the previous year when subtracting days", () => {
      const day = CalendarDay.fromIsoString("2026-01-01");

      expect(day.minusDays(1).toIsoString()).toBe("2025-12-31");
    });

    it("considers a day on or after itself", () => {
      const day = CalendarDay.fromIsoString("2026-12-20");

      expect(day.isOnOrAfter(day)).toBe(true);
    });

    it("considers a later day as on or after an earlier day", () => {
      const earlier = CalendarDay.fromIsoString("2026-12-20");
      const later = CalendarDay.fromIsoString("2026-12-21");

      expect(later.isOnOrAfter(earlier)).toBe(true);
    });

    it("rejects an earlier day as on or after a later day", () => {
      const earlier = CalendarDay.fromIsoString("2026-12-20");
      const later = CalendarDay.fromIsoString("2026-12-21");

      expect(earlier.isOnOrAfter(later)).toBe(false);
    });

    it("considers two days built from the same ISO string equal", () => {
      const one = CalendarDay.fromIsoString("2026-12-20");
      const another = CalendarDay.fromIsoString("2026-12-20");

      expect(one.equals(another)).toBe(true);
    });

    it("distinguishes two different days", () => {
      const one = CalendarDay.fromIsoString("2026-12-20");
      const another = CalendarDay.fromIsoString("2026-12-21");

      expect(one.equals(another)).toBe(false);
    });
  });
});
