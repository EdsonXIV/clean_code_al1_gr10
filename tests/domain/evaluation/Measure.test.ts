import { describe, expect, it } from "vitest";
import { Measure } from "../../../src/domain/evaluation/Measure";
import { InvalidMeasureError } from "../../../src/domain/errors/domainErrors";

describe("Code review domain", () => {
  describe("Measure", () => {
    it("accepts a positive number", () => {
      expect(Measure.of(12).value).toBe(12);
    });

    it("accepts zero", () => {
      expect(Measure.of(0).value).toBe(0);
    });

    it("rejects a negative number", () => {
      expect(() => Measure.of(-1)).toThrow(InvalidMeasureError);
    });

    it("rejects NaN", () => {
      expect(() => Measure.of(Number.NaN)).toThrow(InvalidMeasureError);
    });

    it("rejects positive infinity", () => {
      expect(() => Measure.of(Number.POSITIVE_INFINITY)).toThrow(InvalidMeasureError);
    });
  });
});
