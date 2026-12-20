import { describe, expect, it } from "vitest";
import { CalendarDay } from "../../src/domain/time/CalendarDay";
import { FixedClock } from "./FixedClock";

describe("FixedClock", () => {
  it("returns the day it was given", () => {
    const clock = new FixedClock(CalendarDay.fromIsoString("2026-12-20"));

    const today = clock.today();

    expect(today.toIsoString()).toBe("2026-12-20");
  });

  it("returns the day it was moved to", () => {
    const clock = new FixedClock(CalendarDay.fromIsoString("2026-12-20"));

    clock.moveTo(CalendarDay.fromIsoString("2026-12-25"));

    expect(clock.today().toIsoString()).toBe("2026-12-25");
  });
});
