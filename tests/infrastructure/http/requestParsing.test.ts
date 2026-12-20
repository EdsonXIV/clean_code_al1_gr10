import { describe, expect, it } from "vitest";
import { ValidationError } from "../../../src/domain/errors/ValidationError";
import {
  InvalidRequestError,
  optionalBoolean,
  optionalString,
  optionalStringArray,
  parseTagsQuery,
  requireNumber,
  requireString
} from "../../../src/infrastructure/http/requestParsing";

describe("requestParsing", () => {
  describe("InvalidRequestError", () => {
    it("is a validation error carrying its message", () => {
      const error = new InvalidRequestError("something is wrong");

      expect(error).toBeInstanceOf(ValidationError);
      expect(error.message).toBe("something is wrong");
    });
  });

  describe("requireString", () => {
    it("returns the text of the field", () => {
      const body = { module: "src/order/OrderService.ts" };

      const module = requireString(body, "module");

      expect(module).toBe("src/order/OrderService.ts");
    });

    it("rejects a missing field", () => {
      const body = {};

      expect(() => requireString(body, "module")).toThrow(
        new InvalidRequestError('Field "module" is required')
      );
    });

    it("rejects a field that is not a string", () => {
      const body = { module: 42 };

      expect(() => requireString(body, "module")).toThrow(
        new InvalidRequestError('Field "module" must be a string')
      );
    });

    it("treats an undefined body as an empty object", () => {
      expect(() => requireString(undefined, "module")).toThrow(
        new InvalidRequestError('Field "module" is required')
      );
    });

    it("treats a body that is not an object as an empty object", () => {
      expect(() => requireString("module", "module")).toThrow(
        new InvalidRequestError('Field "module" is required')
      );
    });

    it("treats an array body as an empty object", () => {
      expect(() => requireString(["module"], "module")).toThrow(
        new InvalidRequestError('Field "module" is required')
      );
    });
  });

  describe("requireNumber", () => {
    it("returns the number of the field", () => {
      const body = { threshold: 10 };

      const threshold = requireNumber(body, "threshold");

      expect(threshold).toBe(10);
    });

    it("rejects a missing field", () => {
      const body = {};

      expect(() => requireNumber(body, "threshold")).toThrow(
        new InvalidRequestError('Field "threshold" is required')
      );
    });

    it("rejects a numeric string without converting it", () => {
      const body = { threshold: "10" };

      expect(() => requireNumber(body, "threshold")).toThrow(
        new InvalidRequestError('Field "threshold" must be a number')
      );
    });

    it("rejects a number that is not finite", () => {
      const body = { threshold: Number.POSITIVE_INFINITY };

      expect(() => requireNumber(body, "threshold")).toThrow(
        new InvalidRequestError('Field "threshold" must be a number')
      );
    });

    it("rejects null", () => {
      const body = { threshold: null };

      expect(() => requireNumber(body, "threshold")).toThrow(
        new InvalidRequestError('Field "threshold" must be a number')
      );
    });
  });

  describe("optionalString", () => {
    it("returns the text of the field", () => {
      const body = { date: "2026-12-20" };

      const date = optionalString(body, "date");

      expect(date).toBe("2026-12-20");
    });

    it("returns undefined when the field is missing", () => {
      const body = {};

      const date = optionalString(body, "date");

      expect(date).toBeUndefined();
    });

    it("rejects a field that is not a string", () => {
      const body = { date: 20261220 };

      expect(() => optionalString(body, "date")).toThrow(
        new InvalidRequestError('Field "date" must be a string')
      );
    });
  });

  describe("optionalBoolean", () => {
    it("returns the boolean of the field", () => {
      const body = { forceConformity: true };

      const forceConformity = optionalBoolean(body, "forceConformity", false);

      expect(forceConformity).toBe(true);
    });

    it("returns the default value when the field is missing", () => {
      const body = {};

      const forceConformity = optionalBoolean(body, "forceConformity", false);

      expect(forceConformity).toBe(false);
    });

    it("rejects a field that is not a boolean", () => {
      const body = { forceConformity: "true" };

      expect(() => optionalBoolean(body, "forceConformity", false)).toThrow(
        new InvalidRequestError('Field "forceConformity" must be a boolean')
      );
    });
  });

  describe("optionalStringArray", () => {
    it("returns the texts of the field", () => {
      const body = { tags: ["back", "domain"] };

      const tags = optionalStringArray(body, "tags");

      expect(tags).toEqual(["back", "domain"]);
    });

    it("returns an empty array when the field is missing", () => {
      const body = {};

      const tags = optionalStringArray(body, "tags");

      expect(tags).toEqual([]);
    });

    it("rejects a field that is not an array", () => {
      const body = { tags: "back" };

      expect(() => optionalStringArray(body, "tags")).toThrow(
        new InvalidRequestError('Field "tags" must be an array of strings')
      );
    });

    it("rejects an array holding something other than strings", () => {
      const body = { tags: ["back", 7] };

      expect(() => optionalStringArray(body, "tags")).toThrow(
        new InvalidRequestError('Field "tags" must be an array of strings')
      );
    });
  });

  describe("parseTagsQuery", () => {
    it("returns no tags when the query is absent", () => {
      const tags = parseTagsQuery(undefined);

      expect(tags).toEqual([]);
    });

    it("wraps a single tag into an array", () => {
      const tags = parseTagsQuery("back");

      expect(tags).toEqual(["back"]);
    });

    it("keeps repeated tags as they are", () => {
      const tags = parseTagsQuery(["back", "domain"]);

      expect(tags).toEqual(["back", "domain"]);
    });

    it("rejects a query that is neither a text nor an array of texts", () => {
      expect(() => parseTagsQuery({ nested: "back" })).toThrow(
        new InvalidRequestError('Field "tags" must be an array of strings')
      );
    });

    it("drops an empty tag value", () => {
      const tags = parseTagsQuery("");

      expect(tags).toEqual([]);
    });

    it("drops a whitespace-only tag value", () => {
      const tags = parseTagsQuery("   ");

      expect(tags).toEqual([]);
    });

    it("drops empty entries inside an array of tags", () => {
      const tags = parseTagsQuery(["back", "", "  ", "domain"]);

      expect(tags).toEqual(["back", "domain"]);
    });

    it("trims whitespace around each tag", () => {
      const tags = parseTagsQuery(["  back  ", "domain"]);

      expect(tags).toEqual(["back", "domain"]);
    });

    it("deduplicates repeated tags", () => {
      const tags = parseTagsQuery(["back", "back", "domain"]);

      expect(tags).toEqual(["back", "domain"]);
    });
  });
});
