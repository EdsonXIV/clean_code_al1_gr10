import { beforeEach, describe, expect, it } from "vitest";
import { CardNotFoundError } from "../../src/application/applicationErrors";
import { EvaluateMeasure } from "../../src/application/EvaluateMeasure";
import { InvalidMeasureError } from "../../src/domain/errors/domainErrors";
import { FixedCurrentUser } from "../../src/infrastructure/user/FixedCurrentUser";
import { InMemoryCardRepository } from "../../src/infrastructure/persistence/InMemoryCardRepository";
import { aCard } from "../support/cardBuilder";

const OWNER_ID = "owner-1";
const THRESHOLD_OF_TEN = 10;

describe("EvaluateMeasure", () => {
  let cards: InMemoryCardRepository;
  let evaluateMeasure: EvaluateMeasure;

  beforeEach(() => {
    const card = aCard()
      .withId("card-1")
      .withOwner(OWNER_ID)
      .withMetric("CYCLOMATIC_COMPLEXITY")
      .withThreshold(THRESHOLD_OF_TEN)
      .withLevel("LEVEL_3")
      .build();
    const otherOwnerCard = aCard().withId("card-2").withOwner("owner-2").build();
    cards = new InMemoryCardRepository([card, otherOwnerCard]);
    evaluateMeasure = new EvaluateMeasure(cards, new FixedCurrentUser(OWNER_ID));
  });

  it("evaluates the measure against the card threshold and metric", async () => {
    const evaluation = await evaluateMeasure.execute("card-1", 12);

    expect(evaluation.conformity).toBe("MINOR_DEVIATION");
    expect(evaluation.deviation.rate).toBeCloseTo(0.2);
    expect(evaluation.comparison).toBe("AT_MOST");
  });

  it("changes nothing on the card", async () => {
    await evaluateMeasure.execute("card-1", 100);

    const card = await cards.findById("card-1");
    expect(card?.level.code).toBe("LEVEL_3");
    expect(card?.lastReviewDay).toBeNull();
  });

  it("works without any review session started", async () => {
    const evaluation = await evaluateMeasure.execute("card-1", 10);

    expect(evaluation.conformity).toBe("CONFORM");
  });

  it("rejects an unknown card", async () => {
    await expect(evaluateMeasure.execute("unknown", 10)).rejects.toBeInstanceOf(CardNotFoundError);
  });

  it("rejects the card of another user as not found", async () => {
    await expect(evaluateMeasure.execute("card-2", 10)).rejects.toBeInstanceOf(CardNotFoundError);
  });

  it("rejects a negative measure", async () => {
    await expect(evaluateMeasure.execute("card-1", -1)).rejects.toBeInstanceOf(InvalidMeasureError);
  });
});
