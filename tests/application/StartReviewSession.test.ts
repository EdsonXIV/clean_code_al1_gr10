import { beforeEach, describe, expect, it } from "vitest";
import { ReviewSessionAlreadyStartedError } from "../../src/application/applicationErrors";
import { StartReviewSession } from "../../src/application/StartReviewSession";
import { CalendarDay } from "../../src/domain/time/CalendarDay";
import { FixedCurrentUser } from "../../src/infrastructure/user/FixedCurrentUser";
import { InMemoryCardRepository } from "../../src/infrastructure/persistence/InMemoryCardRepository";
import { InMemoryReviewSessionRepository } from "../../src/infrastructure/persistence/InMemoryReviewSessionRepository";
import { aCard } from "../support/cardBuilder";
import { FixedClock } from "../support/FixedClock";

const OWNER_ID = "owner-1";
const TODAY = CalendarDay.fromIsoString("2026-12-20");
const TOMORROW = CalendarDay.fromIsoString("2026-12-21");
const YESTERDAY = CalendarDay.fromIsoString("2026-12-19");

const neverReviewedCard = aCard().withId("card-1").withOwner(OWNER_ID).build();
const dueCard = aCard().withId("card-2").withOwner(OWNER_ID).withLevel("LEVEL_1").lastReviewedOn(YESTERDAY).build();
const notYetDueCard = aCard().withId("card-3").withOwner(OWNER_ID).withLevel("LEVEL_3").lastReviewedOn(YESTERDAY).build();
const stabilizedCard = aCard().withId("card-4").withOwner(OWNER_ID).withLevel("STABILIZED").lastReviewedOn(YESTERDAY).build();
const otherOwnerCard = aCard().withId("card-5").withOwner("owner-2").build();

describe("StartReviewSession", () => {
  let cards: InMemoryCardRepository;
  let sessions: InMemoryReviewSessionRepository;
  let startReviewSession: StartReviewSession;

  beforeEach(() => {
    cards = new InMemoryCardRepository([neverReviewedCard, dueCard, notYetDueCard, stabilizedCard, otherOwnerCard]);
    sessions = new InMemoryReviewSessionRepository();
    startReviewSession = new StartReviewSession(cards, sessions, new FixedCurrentUser(OWNER_ID), new FixedClock(TODAY));
  });

  it("starts the session on the day given by the clock when no day is requested", async () => {
    const startedSession = await startReviewSession.execute();

    expect(startedSession.day.equals(TODAY)).toBe(true);
  });

  it("starts the session on the requested day", async () => {
    const startedSession = await startReviewSession.execute(TOMORROW);

    expect(startedSession.day.equals(TOMORROW)).toBe(true);
  });

  it("proposes the due cards of the current user in creation order", async () => {
    const startedSession = await startReviewSession.execute();

    expect(startedSession.cards).toEqual([neverReviewedCard, dueCard]);
  });

  it("proposes the cards that become due on a later requested day", async () => {
    const startedSession = await startReviewSession.execute(CalendarDay.fromIsoString("2026-12-22"));

    expect(startedSession.cards).toEqual([neverReviewedCard, dueCard, notYetDueCard]);
  });

  it("saves the session with the ids of the proposed cards", async () => {
    await startReviewSession.execute();

    const savedSession = await sessions.findByOwnerAndDay(OWNER_ID, TODAY);
    expect(savedSession?.proposedCardIds).toEqual(["card-1", "card-2"]);
    expect(savedSession?.reviewedCardIds).toEqual([]);
  });

  it("starts a session even when no card is due", async () => {
    const emptyCardsSession = new StartReviewSession(
      new InMemoryCardRepository([stabilizedCard]),
      sessions,
      new FixedCurrentUser(OWNER_ID),
      new FixedClock(TODAY)
    );

    const startedSession = await emptyCardsSession.execute();

    expect(startedSession.cards).toEqual([]);
    expect(await sessions.findByOwnerAndDay(OWNER_ID, TODAY)).toBeDefined();
  });

  it("rejects a second session for the same day", async () => {
    await startReviewSession.execute(TODAY);

    await expect(startReviewSession.execute(TODAY)).rejects.toThrow(
      new ReviewSessionAlreadyStartedError(TODAY)
    );
  });

  it("leaves out a card created after the session started and proposes it in the next one", async () => {
    await startReviewSession.execute(TODAY);
    const lateCard = aCard().withId("card-6").withOwner(OWNER_ID).build();
    await cards.save(lateCard);

    const nextSession = await startReviewSession.execute(TOMORROW);

    const todaySession = await sessions.findByOwnerAndDay(OWNER_ID, TODAY);
    expect(todaySession?.proposedCardIds).not.toContain("card-6");
    expect(nextSession.cards).toContain(lateCard);
  });

  it("proposes again a card left unreviewed in the previous session", async () => {
    await startReviewSession.execute(TODAY);

    const nextSession = await startReviewSession.execute(TOMORROW);

    expect(nextSession.cards).toContain(dueCard);
  });
});
