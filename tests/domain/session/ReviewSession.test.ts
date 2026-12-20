import { describe, expect, it } from "vitest";
import { ReviewSession } from "../../../src/domain/session/ReviewSession";
import { CalendarDay } from "../../../src/domain/time/CalendarDay";
import {
  CardAlreadyReviewedError,
  CardNotInReviewSessionError
} from "../../../src/domain/errors/domainErrors";

const TODAY = CalendarDay.fromIsoString("2026-12-20");

describe("Code review domain", () => {
  describe("ReviewSession", () => {
    it("starts without any reviewed cards", () => {
      const session = ReviewSession.start({
        ownerId: "user-1",
        day: TODAY,
        proposedCardIds: ["card-1", "card-2"]
      });

      expect(session.ownerId).toBe("user-1");
      expect(session.day.toIsoString()).toBe("2026-12-20");
      expect(session.proposedCardIds).toEqual(["card-1", "card-2"]);
      expect(session.reviewedCardIds).toEqual([]);
    });

    it("records a review for a proposed card", () => {
      const session = ReviewSession.start({
        ownerId: "user-1",
        day: TODAY,
        proposedCardIds: ["card-1", "card-2"]
      });

      session.registerReviewOf("card-1");

      expect(session.reviewedCardIds).toEqual(["card-1"]);
    });

    it("refuses to review a card that was not proposed", () => {
      const session = ReviewSession.start({
        ownerId: "user-1",
        day: TODAY,
        proposedCardIds: ["card-1"]
      });

      expect(() => session.registerReviewOf("card-2")).toThrow(CardNotInReviewSessionError);
    });

    it("refuses to review the same card twice in one session", () => {
      const session = ReviewSession.start({
        ownerId: "user-1",
        day: TODAY,
        proposedCardIds: ["card-1"]
      });

      session.registerReviewOf("card-1");

      expect(() => session.registerReviewOf("card-1")).toThrow(CardAlreadyReviewedError);
    });

    it("restores a session together with its reviewed cards", () => {
      const session = ReviewSession.restore({
        ownerId: "user-1",
        day: TODAY,
        proposedCardIds: ["card-1", "card-2"],
        reviewedCardIds: ["card-1"]
      });

      expect(session.reviewedCardIds).toEqual(["card-1"]);
    });
  });
});
