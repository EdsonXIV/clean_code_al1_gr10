import { describe, expect, it } from "vitest";
import { CardNotFoundError } from "../../src/application/applicationErrors";
import { findOwnedCard } from "../../src/application/findOwnedCard";
import { InMemoryCardRepository } from "../../src/infrastructure/persistence/InMemoryCardRepository";
import { aCard } from "../support/cardBuilder";

describe("findOwnedCard", () => {
  it("returns the card when it belongs to the owner", async () => {
    const card = aCard().withId("card-1").withOwner("user-1").build();
    const cards = new InMemoryCardRepository([card]);

    const foundCard = await findOwnedCard(cards, "card-1", "user-1");

    expect(foundCard).toBe(card);
  });

  it("rejects an unknown card", async () => {
    const cards = new InMemoryCardRepository();

    await expect(findOwnedCard(cards, "card-1", "user-1")).rejects.toThrow(
      new CardNotFoundError("card-1")
    );
  });

  it("rejects the card of another owner as not found", async () => {
    const card = aCard().withId("card-1").withOwner("user-2").build();
    const cards = new InMemoryCardRepository([card]);

    await expect(findOwnedCard(cards, "card-1", "user-1")).rejects.toBeInstanceOf(
      CardNotFoundError
    );
  });
});
