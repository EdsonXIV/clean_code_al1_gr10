import { describe, expect, it } from "vitest";
import { Level, REVIEW_DELAYS_IN_DAYS } from "../../../src/domain/card/Level";
import { InvalidLevelError } from "../../../src/domain/errors/domainErrors";

describe("Code review domain", () => {
  describe("Level", () => {
    it("starts a new card at LEVEL_1", () => {
      expect(Level.first().code).toBe("LEVEL_1");
    });

    it("parses each known level code", () => {
      const codes = ["LEVEL_1", "LEVEL_2", "LEVEL_3", "LEVEL_4", "LEVEL_5", "LEVEL_6", "STABILIZED"];

      for (const code of codes) {
        expect(Level.fromCode(code).code).toBe(code);
      }
    });

    it("rejects an unknown level code", () => {
      expect(() => Level.fromCode("LEVEL_42")).toThrow(InvalidLevelError);
    });

    it("recognises STABILIZED as stabilized", () => {
      expect(Level.fromCode("STABILIZED").isStabilized()).toBe(true);
    });

    it("recognises other levels as not stabilized", () => {
      expect(Level.fromCode("LEVEL_1").isStabilized()).toBe(false);
      expect(Level.fromCode("LEVEL_6").isStabilized()).toBe(false);
    });

    it("exposes the review delay of each non-stabilized level", () => {
      const [delay1, delay2, delay3, delay4, delay5, delay6] = REVIEW_DELAYS_IN_DAYS;

      expect(Level.fromCode("LEVEL_1").delayInDays()).toBe(delay1);
      expect(Level.fromCode("LEVEL_2").delayInDays()).toBe(delay2);
      expect(Level.fromCode("LEVEL_3").delayInDays()).toBe(delay3);
      expect(Level.fromCode("LEVEL_4").delayInDays()).toBe(delay4);
      expect(Level.fromCode("LEVEL_5").delayInDays()).toBe(delay5);
      expect(Level.fromCode("LEVEL_6").delayInDays()).toBe(delay6);
    });

    it("refuses to report a delay for a stabilized level", () => {
      expect(() => Level.fromCode("STABILIZED").delayInDays()).toThrow();
    });

    it("advances to the next level", () => {
      expect(Level.fromCode("LEVEL_1").next().code).toBe("LEVEL_2");
      expect(Level.fromCode("LEVEL_5").next().code).toBe("LEVEL_6");
    });

    it("stabilizes after LEVEL_6", () => {
      expect(Level.fromCode("LEVEL_6").next().code).toBe("STABILIZED");
    });

    it("stays stabilized when advancing from STABILIZED", () => {
      expect(Level.fromCode("STABILIZED").next().code).toBe("STABILIZED");
    });

    it("steps back one level", () => {
      expect(Level.fromCode("LEVEL_3").previous().code).toBe("LEVEL_2");
    });

    it("stays at LEVEL_1 when stepping back from LEVEL_1", () => {
      expect(Level.fromCode("LEVEL_1").previous().code).toBe("LEVEL_1");
    });

    it("considers two levels with the same code equal", () => {
      expect(Level.fromCode("LEVEL_3").equals(Level.fromCode("LEVEL_3"))).toBe(true);
    });

    it("distinguishes two levels with different codes", () => {
      expect(Level.fromCode("LEVEL_3").equals(Level.fromCode("LEVEL_4"))).toBe(false);
    });
  });
});
