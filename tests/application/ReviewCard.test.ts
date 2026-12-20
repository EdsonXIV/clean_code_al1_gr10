import { beforeEach, describe, expect, it } from "vitest";
import { CardNotFoundError, NoReviewSessionStartedError } from "../../src/application/applicationErrors";
import { ReviewCard, ReviewCardCommand } from "../../src/application/ReviewCard";
import {
  CardAlreadyReviewedError,
  CardNotInReviewSessionError,
  InvalidMeasureError
} from "../../src/domain/errors/domainErrors";
import { ReviewSession } from "../../src/domain/session/ReviewSession";
import { CalendarDay } from "../../src/domain/time/CalendarDay";
import { FixedCurrentUser } from "../../src/infrastructure/user/FixedCurrentUser";
import { InMemoryCardRepository } from "../../src/infrastructure/persistence/InMemoryCardRepository";
import { InMemoryReviewSessionRepository } from "../../src/infrastructure/persistence/InMemoryReviewSessionRepository";
import { aCard } from "../support/cardBuilder";

const OWNER_ID = "owner-1";
const SESSION_DAY = CalendarDay.fromIsoString("2026-12-20");
const EARLIER_SESSION_DAY = CalendarDay.fromIsoString("2026-12-10");
const THRESHOLD_OF_TEN = 10;
const MINOR_DEVIATION_MEASURE = 12;

const MINOR_DEVIATION_REVIEW: ReviewCardCommand = {
  cardId: "card-1",
  measuredValue: MINOR_DEVIATION_MEASURE,
  forceConformity: false
};

function startSession(day: CalendarDay, proposedCardIds: readonly string[]): ReviewSession {
  return ReviewSession.start({ ownerId: OWNER_ID, day, proposedCardIds });
}

describe("ReviewCard", () => {
  let cards: InMemoryCardRepository;
  let sessions: InMemoryReviewSessionRepository;
  let reviewCard: ReviewCard;

  beforeEach(() => {
    const card = aCard()
      .withId("card-1")
      .withOwner(OWNER_ID)
      .withMetric("CYCLOMATIC_COMPLEXITY")
      .withThreshold(THRESHOLD_OF_TEN)
      .withLevel("LEVEL_3")
      .build();
    const unproposedCard = aCard().withId("card-2").withOwner(OWNER_ID).build();
    const otherOwnerCard = aCard().withId("card-3").withOwner("owner-2").build();
    cards = new InMemoryCardRepository([card, unproposedCard, otherOwnerCard]);
    sessions = new InMemoryReviewSessionRepository();
    reviewCard = new ReviewCard(cards, sessions, new FixedCurrentUser(OWNER_ID));
  });

  describe("with a started session proposing the card", () => {
    beforeEach(async () => {
      await sessions.save(startSession(SESSION_DAY, ["card-1", "card-3"]));
    });

    it("moves the card according to the evaluation and returns the outcome", async () => {
      const outcome = await reviewCard.execute(MINOR_DEVIATION_REVIEW);

      expect(outcome.card.level.code).toBe("LEVEL_2");
      expect(outcome.previousLevel.code).toBe("LEVEL_3");
      expect(outcome.evaluation.conformity).toBe("MINOR_DEVIATION");
      expect(outcome.waived).toBe(false);
    });

    it("records the session day as the review date of the card", async () => {
      const outcome = await reviewCard.execute(MINOR_DEVIATION_REVIEW);

      expect(outcome.card.lastReviewDay?.equals(SESSION_DAY)).toBe(true);
    });

    it("waives a non conform measure when conformity is forced", async () => {
      const outcome = await reviewCard.execute({ ...MINOR_DEVIATION_REVIEW, forceConformity: true });

      expect(outcome.card.level.code).toBe("LEVEL_4");
      expect(outcome.waived).toBe(true);
    });

    it("saves the reviewed card", async () => {
      await reviewCard.execute(MINOR_DEVIATION_REVIEW);

      const savedCard = await cards.findById("card-1");
      expect(savedCard?.level.code).toBe("LEVEL_2");
    });

    it("saves the session with the card marked as reviewed", async () => {
      await reviewCard.execute(MINOR_DEVIATION_REVIEW);

      const savedSession = await sessions.findLatestStartedByOwner(OWNER_ID);
      expect(savedSession?.reviewedCardIds).toEqual(["card-1"]);
    });

    it("rejects a second review of the same card in the session", async () => {
      await reviewCard.execute(MINOR_DEVIATION_REVIEW);

      await expect(reviewCard.execute(MINOR_DEVIATION_REVIEW)).rejects.toBeInstanceOf(
        CardAlreadyReviewedError
      );
    });

    it("rejects a card that the session did not propose", async () => {
      const command = { ...MINOR_DEVIATION_REVIEW, cardId: "card-2" };

      await expect(reviewCard.execute(command)).rejects.toBeInstanceOf(CardNotInReviewSessionError);
    });

    it("rejects an unknown card as not found", async () => {
      const command = { ...MINOR_DEVIATION_REVIEW, cardId: "unknown" };

      await expect(reviewCard.execute(command)).rejects.toBeInstanceOf(CardNotFoundError);
    });

    it("rejects the card of another user as not found", async () => {
      const command = { ...MINOR_DEVIATION_REVIEW, cardId: "card-3" };

      await expect(reviewCard.execute(command)).rejects.toBeInstanceOf(CardNotFoundError);
    });

    it("does not use up the review when the measure is invalid", async () => {
      await reviewCard.execute({ ...MINOR_DEVIATION_REVIEW, measuredValue: -1 }).catch(() => undefined);

      const outcome = await reviewCard.execute(MINOR_DEVIATION_REVIEW);

      expect(outcome.previousLevel.code).toBe("LEVEL_3");
    });

    it("rejects an invalid measure", async () => {
      const command = { ...MINOR_DEVIATION_REVIEW, measuredValue: -1 };

      await expect(reviewCard.execute(command)).rejects.toBeInstanceOf(InvalidMeasureError);
    });
  });

  it("rejects a review when no session has been started", async () => {
    await expect(reviewCard.execute(MINOR_DEVIATION_REVIEW)).rejects.toThrow(
      new NoReviewSessionStartedError()
    );
  });

  it("refers to the latest started session even when its day is earlier", async () => {
    await sessions.save(startSession(SESSION_DAY, ["card-2"]));
    await sessions.save(startSession(EARLIER_SESSION_DAY, ["card-1"]));

    const outcome = await reviewCard.execute(MINOR_DEVIATION_REVIEW);

    expect(outcome.card.lastReviewDay?.equals(EARLIER_SESSION_DAY)).toBe(true);
  });
});
