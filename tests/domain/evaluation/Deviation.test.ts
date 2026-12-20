import { describe, expect, it } from "vitest";
import { Deviation, MINOR_DEVIATION_TOLERANCE } from "../../../src/domain/evaluation/Deviation";
import { Measure } from "../../../src/domain/evaluation/Measure";
import { Threshold } from "../../../src/domain/card/Threshold";

describe("Code review domain", () => {
  describe("Deviation", () => {
    it("has a rate of zero when there is no deviation", () => {
      expect(Deviation.none().rate).toBe(0);
    });

    it("computes the relative gap between a measure and a threshold", () => {
      const deviation = Deviation.between(Measure.of(12), Threshold.of(10));

      expect(deviation.rate).toBeCloseTo(0.2, 10);
    });

    it("treats the symmetric gap the same way", () => {
      const deviation = Deviation.between(Measure.of(8), Threshold.of(10));

      expect(deviation.rate).toBeCloseTo(0.2, 10);
    });

    it("treats a deviation equal to the tolerance as minor", () => {
      const deviation = Deviation.between(Measure.of(12), Threshold.of(10));

      expect(deviation.rate).toBeCloseTo(MINOR_DEVIATION_TOLERANCE, 10);
      expect(deviation.isMinor()).toBe(true);
    });

    it("treats a deviation above the tolerance as not minor", () => {
      const deviation = Deviation.between(Measure.of(13), Threshold.of(10));

      expect(deviation.isMinor()).toBe(false);
    });

    it("treats a none deviation as minor", () => {
      expect(Deviation.none().isMinor()).toBe(true);
    });
  });
});
