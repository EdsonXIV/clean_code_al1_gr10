import { describe, expect, it } from "vitest";
import { ConflictError } from "../../../src/domain/errors/ConflictError";

class ConcreteConflictError extends ConflictError {
  constructor() {
    super("something clashes");
  }
}

describe("Code review domain", () => {
  describe("ConflictError", () => {
    it("names itself ConflictError", () => {
      const error = new ConcreteConflictError();

      expect(error.name).toBe("ConflictError");
    });

    it("inherits from Error", () => {
      const error = new ConcreteConflictError();

      expect(error).toBeInstanceOf(Error);
    });
  });
});
