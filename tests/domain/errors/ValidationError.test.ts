import { describe, expect, it } from "vitest";
import { ValidationError } from "../../../src/domain/errors/ValidationError";

class ConcreteValidationError extends ValidationError {
  constructor() {
    super("something is invalid");
  }
}

describe("Code review domain", () => {
  describe("ValidationError", () => {
    it("names itself ValidationError", () => {
      const error = new ConcreteValidationError();

      expect(error.name).toBe("ValidationError");
    });

    it("inherits from Error", () => {
      const error = new ConcreteValidationError();

      expect(error).toBeInstanceOf(Error);
    });
  });
});
