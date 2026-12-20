import { describe, expect, it } from "vitest";
import { RandomIdGenerator } from "../../../src/infrastructure/identity/RandomIdGenerator";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

describe("Code review domain", () => {
  describe("RandomIdGenerator", () => {
    it("returns a value matching the UUID format", () => {
      const generator = new RandomIdGenerator();

      expect(generator.generate()).toMatch(UUID_PATTERN);
    });

    it("returns a different value on each call", () => {
      const generator = new RandomIdGenerator();

      expect(generator.generate()).not.toBe(generator.generate());
    });
  });
});
