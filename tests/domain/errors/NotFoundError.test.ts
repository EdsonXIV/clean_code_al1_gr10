import { describe, expect, it } from "vitest";
import { NotFoundError } from "../../../src/domain/errors/NotFoundError";

class ConcreteNotFoundError extends NotFoundError {
  constructor() {
    super("something is missing");
  }
}

describe("Code review domain", () => {
  describe("NotFoundError", () => {
    it("names itself NotFoundError", () => {
      const error = new ConcreteNotFoundError();

      expect(error.name).toBe("NotFoundError");
    });

    it("inherits from Error", () => {
      const error = new ConcreteNotFoundError();

      expect(error).toBeInstanceOf(Error);
    });
  });
});
