import { describe, expect, it } from "vitest";
import { SilentReviewReminderNotifier } from "../../../src/infrastructure/notification/SilentReviewReminderNotifier";

describe("Code review domain", () => {
  describe("SilentReviewReminderNotifier", () => {
    it("resolves without doing anything", async () => {
      const notifier = new SilentReviewReminderNotifier();

      await expect(notifier.scheduleDailyReminder("user-1", "09:00")).resolves.toBeUndefined();
    });
  });
});
