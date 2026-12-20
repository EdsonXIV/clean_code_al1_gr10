import { describe, expect, it } from "vitest";
import { Tags } from "../../../src/domain/card/Tags";

describe("Code review domain", () => {
  describe("Tags", () => {
    it("preserves the order given", () => {
      const tags = Tags.from(["back", "domain", "api"]);

      expect(tags.values).toEqual(["back", "domain", "api"]);
    });

    it("trims each tag", () => {
      const tags = Tags.from(["  back ", "domain"]);

      expect(tags.values).toEqual(["back", "domain"]);
    });

    it("drops empty tags", () => {
      const tags = Tags.from(["back", "", "   ", "domain"]);

      expect(tags.values).toEqual(["back", "domain"]);
    });

    it("drops duplicates while keeping the first occurrence", () => {
      const tags = Tags.from(["back", "domain", "back"]);

      expect(tags.values).toEqual(["back", "domain"]);
    });

    it("treats different casings as distinct", () => {
      const tags = Tags.from(["back", "Back"]);

      expect(tags.values).toEqual(["back", "Back"]);
    });

    it("exposes an empty list via Tags.empty", () => {
      const tags = Tags.empty();

      expect(tags.values).toEqual([]);
    });

    it("returns true when any wanted tag matches", () => {
      const tags = Tags.from(["back", "domain"]);

      expect(tags.containsAnyOf(["front", "domain"])).toBe(true);
    });

    it("returns false when no wanted tag matches", () => {
      const tags = Tags.from(["back", "domain"]);

      expect(tags.containsAnyOf(["front"])).toBe(false);
    });

    it("returns false when the wanted list is empty", () => {
      const tags = Tags.from(["back", "domain"]);

      expect(tags.containsAnyOf([])).toBe(false);
    });

    it("compares wanted tags case-sensitively", () => {
      const tags = Tags.from(["back"]);

      expect(tags.containsAnyOf(["Back"])).toBe(false);
    });
  });
});
