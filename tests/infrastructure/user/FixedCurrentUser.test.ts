import { describe, expect, it } from "vitest";
import { DEFAULT_USER_ID, FixedCurrentUser } from "../../../src/infrastructure/user/FixedCurrentUser";

describe("Code review domain", () => {
  describe("FixedCurrentUser", () => {
    it("returns DEFAULT_USER_ID when no user id is provided", () => {
      expect(new FixedCurrentUser().id()).toBe(DEFAULT_USER_ID);
    });

    it("returns the user id passed to the constructor", () => {
      expect(new FixedCurrentUser("explicit-user").id()).toBe("explicit-user");
    });
  });
});
