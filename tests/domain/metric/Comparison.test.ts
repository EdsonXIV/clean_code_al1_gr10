import { describe, expect, it } from "vitest";
import { isConform } from "../../../src/domain/metric/Comparison";

describe("Code review domain", () => {
  describe("isConform", () => {
    it("treats a measure above the threshold as conforming when AT_LEAST is expected", () => {
      expect(isConform("AT_LEAST", 85, 80)).toBe(true);
    });

    it("treats a measure equal to the threshold as conforming when AT_LEAST is expected", () => {
      expect(isConform("AT_LEAST", 80, 80)).toBe(true);
    });

    it("treats a measure below the threshold as non-conforming when AT_LEAST is expected", () => {
      expect(isConform("AT_LEAST", 79, 80)).toBe(false);
    });

    it("treats a measure below the threshold as conforming when AT_MOST is expected", () => {
      expect(isConform("AT_MOST", 5, 10)).toBe(true);
    });

    it("treats a measure equal to the threshold as conforming when AT_MOST is expected", () => {
      expect(isConform("AT_MOST", 10, 10)).toBe(true);
    });

    it("treats a measure above the threshold as non-conforming when AT_MOST is expected", () => {
      expect(isConform("AT_MOST", 11, 10)).toBe(false);
    });
  });
});
