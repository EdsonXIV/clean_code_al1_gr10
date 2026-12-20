import { describe, expect, it } from "vitest";
import { ReviewSession } from "../../../src/domain/session/ReviewSession";
import { CalendarDay } from "../../../src/domain/time/CalendarDay";
import { InMemoryReviewSessionRepository } from "../../../src/infrastructure/persistence/InMemoryReviewSessionRepository";

const FIRST_DAY = CalendarDay.fromIsoString("2026-12-20");
const SECOND_DAY = CalendarDay.fromIsoString("2026-12-21");

function sessionOf(ownerId: string, day: CalendarDay): ReviewSession {
  return ReviewSession.start({ ownerId, day, proposedCardIds: [] });
}

describe("InMemoryReviewSessionRepository", () => {
  it("finds a saved session by owner and day", async () => {
    const repository = new InMemoryReviewSessionRepository();
    const session = sessionOf("user-1", FIRST_DAY);

    await repository.save(session);

    expect(await repository.findByOwnerAndDay("user-1", FIRST_DAY)).toBe(session);
  });

  it("finds nothing for a day without session", async () => {
    const repository = new InMemoryReviewSessionRepository();
    await repository.save(sessionOf("user-1", FIRST_DAY));

    const foundSession = await repository.findByOwnerAndDay("user-1", SECOND_DAY);

    expect(foundSession).toBeUndefined();
  });

  it("finds nothing for the same day of another owner", async () => {
    const repository = new InMemoryReviewSessionRepository();
    await repository.save(sessionOf("user-1", FIRST_DAY));

    const foundSession = await repository.findByOwnerAndDay("user-2", FIRST_DAY);

    expect(foundSession).toBeUndefined();
  });

  it("finds the latest started session of the owner whatever its day", async () => {
    const repository = new InMemoryReviewSessionRepository();
    const laterDaySession = sessionOf("user-1", SECOND_DAY);
    const earlierDaySession = sessionOf("user-1", FIRST_DAY);
    await repository.save(laterDaySession);

    await repository.save(earlierDaySession);

    expect(await repository.findLatestStartedByOwner("user-1")).toBe(earlierDaySession);
  });

  it("keeps the start order when an existing session is saved again", async () => {
    const repository = new InMemoryReviewSessionRepository();
    const firstSession = sessionOf("user-1", FIRST_DAY);
    const secondSession = sessionOf("user-1", SECOND_DAY);
    await repository.save(firstSession);
    await repository.save(secondSession);

    await repository.save(firstSession);

    expect(await repository.findLatestStartedByOwner("user-1")).toBe(secondSession);
  });

  it("ignores the sessions of other owners when finding the latest", async () => {
    const repository = new InMemoryReviewSessionRepository();
    const ownSession = sessionOf("user-1", FIRST_DAY);
    await repository.save(ownSession);

    await repository.save(sessionOf("user-2", SECOND_DAY));

    expect(await repository.findLatestStartedByOwner("user-1")).toBe(ownSession);
  });

  it("finds no latest session for an owner who never started one", async () => {
    const repository = new InMemoryReviewSessionRepository();

    const latestSession = await repository.findLatestStartedByOwner("user-1");

    expect(latestSession).toBeUndefined();
  });
});
