import { beforeEach, describe, expect, it } from "vitest";
import { CreateCard, CreateCardCommand } from "../../src/application/CreateCard";
import {
  EmptyModulePathError,
  InvalidThresholdError,
  UnknownMetricError
} from "../../src/domain/errors/domainErrors";
import { FixedCurrentUser } from "../../src/infrastructure/user/FixedCurrentUser";
import { InMemoryCardRepository } from "../../src/infrastructure/persistence/InMemoryCardRepository";
import { SequentialIdGenerator } from "../support/SequentialIdGenerator";

const OWNER_ID = "owner-1";

const VALID_COMMAND: CreateCardCommand = {
  module: "  src/order/OrderService.ts  ",
  metricCode: "CYCLOMATIC_COMPLEXITY",
  threshold: 10,
  tags: [" back ", "domain", "back", ""]
};

describe("CreateCard", () => {
  let cards: InMemoryCardRepository;
  let createCard: CreateCard;

  beforeEach(() => {
    cards = new InMemoryCardRepository();
    createCard = new CreateCard(cards, new FixedCurrentUser(OWNER_ID), new SequentialIdGenerator());
  });

  it("creates a card at the first level, never reviewed", async () => {
    const card = await createCard.execute(VALID_COMMAND);

    expect(card.level.code).toBe("LEVEL_1");
    expect(card.lastReviewDay).toBeNull();
  });

  it("gives the card a generated id and the current user as owner", async () => {
    const card = await createCard.execute(VALID_COMMAND);

    expect(card.id).toBe("id-1");
    expect(card.belongsTo(OWNER_ID)).toBe(true);
  });

  it("normalizes the module, metric, threshold and tags of the command", async () => {
    const card = await createCard.execute(VALID_COMMAND);

    expect(card.module.value).toBe("src/order/OrderService.ts");
    expect(card.metric.code).toBe("CYCLOMATIC_COMPLEXITY");
    expect(card.threshold.value).toBe(10);
    expect(card.tags.values).toEqual(["back", "domain"]);
  });

  it("saves the created card", async () => {
    const card = await createCard.execute(VALID_COMMAND);

    expect(await cards.findById(card.id)).toBe(card);
  });

  it("rejects an unknown metric", async () => {
    const command = { ...VALID_COMMAND, metricCode: "BUS_FACTOR" };

    await expect(createCard.execute(command)).rejects.toBeInstanceOf(UnknownMetricError);
  });

  it("rejects a module that is empty once trimmed", async () => {
    const command = { ...VALID_COMMAND, module: "   " };

    await expect(createCard.execute(command)).rejects.toBeInstanceOf(EmptyModulePathError);
  });

  it("rejects a threshold that is not strictly positive", async () => {
    const command = { ...VALID_COMMAND, threshold: 0 };

    await expect(createCard.execute(command)).rejects.toBeInstanceOf(InvalidThresholdError);
  });

  it("saves nothing when the command is invalid", async () => {
    const command = { ...VALID_COMMAND, threshold: 0 };

    await createCard.execute(command).catch(() => undefined);

    expect(await cards.findAllByOwner(OWNER_ID)).toEqual([]);
  });
});
