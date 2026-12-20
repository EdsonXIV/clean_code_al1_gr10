import { describe, expect, it } from "vitest";
import { Threshold } from "../../../src/domain/card/Threshold";
import { InvalidThresholdError } from "../../../src/domain/errors/domainErrors";

describe("Code review domain", () => {
  describe("Threshold", () => {
    it("accepts a positive finite number", () => {
      const threshold = Threshold.of(10);

      expect(threshold.value).toBe(10);
    });

    it("rejects zero", () => {
      expect(() => Threshold.of(0)).toThrow(InvalidThresholdError);
    });

    it("rejects a negative number", () => {
      expect(() => Threshold.of(-1)).toThrow(InvalidThresholdError);
    });

    it("rejects NaN", () => {
      expect(() => Threshold.of(Number.NaN)).toThrow(InvalidThresholdError);
    });

    it("rejects positive infinity", () => {
      expect(() => Threshold.of(Number.POSITIVE_INFINITY)).toThrow(InvalidThresholdError);
    });
  });
});
