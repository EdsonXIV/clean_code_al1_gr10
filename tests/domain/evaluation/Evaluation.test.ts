import { describe, expect, it } from "vitest";
import { Evaluation } from "../../../src/domain/evaluation/Evaluation";
import { Measure } from "../../../src/domain/evaluation/Measure";
import { Threshold } from "../../../src/domain/card/Threshold";

describe("Code review domain", () => {
  describe("Evaluation", () => {
    it("reports CONFORM when the measure is within the threshold", () => {
      const evaluation = Evaluation.of(Measure.of(5), Threshold.of(10), "AT_MOST");

      expect(evaluation.conformity).toBe("CONFORM");
      expect(evaluation.isConform()).toBe(true);
    });

    it("reports a measure exactly at the threshold as CONFORM", () => {
      const evaluation = Evaluation.of(Measure.of(10), Threshold.of(10), "AT_MOST");

      expect(evaluation.conformity).toBe("CONFORM");
    });

    it("has no deviation when the measure is conforming", () => {
      const evaluation = Evaluation.of(Measure.of(5), Threshold.of(10), "AT_MOST");

      expect(evaluation.deviation.rate).toBe(0);
    });

    it("reports MINOR_DEVIATION when the measure is 20 percent above an AT_MOST threshold", () => {
      const evaluation = Evaluation.of(Measure.of(12), Threshold.of(10), "AT_MOST");

      expect(evaluation.conformity).toBe("MINOR_DEVIATION");
      expect(evaluation.isConform()).toBe(false);
    });

    it("reports MAJOR_DEVIATION when the measure is 30 percent above an AT_MOST threshold", () => {
      const evaluation = Evaluation.of(Measure.of(13), Threshold.of(10), "AT_MOST");

      expect(evaluation.conformity).toBe("MAJOR_DEVIATION");
    });

    it("reports MINOR_DEVIATION when the measure is 20 percent below an AT_LEAST threshold", () => {
      const evaluation = Evaluation.of(Measure.of(64), Threshold.of(80), "AT_LEAST");

      expect(evaluation.conformity).toBe("MINOR_DEVIATION");
    });

    it("exposes the inputs through its getters", () => {
      const measure = Measure.of(12);
      const threshold = Threshold.of(10);

      const evaluation = Evaluation.of(measure, threshold, "AT_MOST");

      expect(evaluation.measure).toBe(measure);
      expect(evaluation.threshold).toBe(threshold);
      expect(evaluation.comparison).toBe("AT_MOST");
    });
  });
});
