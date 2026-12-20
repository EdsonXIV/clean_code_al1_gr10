import { describe, expect, it } from "vitest";
import { ModulePath } from "../../../src/domain/card/ModulePath";
import { EmptyModulePathError } from "../../../src/domain/errors/domainErrors";

describe("Code review domain", () => {
  describe("ModulePath", () => {
    it("trims leading and trailing whitespace", () => {
      const path = ModulePath.of("  src/order/OrderService.ts  ");

      expect(path.value).toBe("src/order/OrderService.ts");
    });

    it("rejects an empty string", () => {
      expect(() => ModulePath.of("")).toThrow(EmptyModulePathError);
    });

    it("rejects a whitespace-only string", () => {
      expect(() => ModulePath.of("   ")).toThrow(EmptyModulePathError);
    });
  });
});
