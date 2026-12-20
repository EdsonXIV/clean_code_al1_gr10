import { describe, expect, it } from "vitest";
import { InMemoryCardRepository } from "../../../src/infrastructure/persistence/InMemoryCardRepository";
import { aCard } from "../../support/cardBuilder";

describe("InMemoryCardRepository", () => {
  it("finds a saved card by its id", async () => {
    const repository = new InMemoryCardRepository();
    const card = aCard().withId("card-1").build();

    await repository.save(card);

    expect(await repository.findById("card-1")).toBe(card);
  });

  it("finds nothing for an unknown id", async () => {
    const repository = new InMemoryCardRepository();

    const foundCard = await repository.findById("unknown");

    expect(foundCard).toBeUndefined();
  });

  it("starts with the initial cards", async () => {
    const initialCard = aCard().withId("card-1").build();
    const repository = new InMemoryCardRepository([initialCard]);

    const foundCard = await repository.findById("card-1");

    expect(foundCard).toBe(initialCard);
  });

  it("lists only the cards of the given owner", async () => {
    const ownCard = aCard().withId("card-1").withOwner("user-1").build();
    const otherCard = aCard().withId("card-2").withOwner("user-2").build();
    const repository = new InMemoryCardRepository([ownCard, otherCard]);

    const ownerCards = await repository.findAllByOwner("user-1");

    expect(ownerCards).toEqual([ownCard]);
  });

  it("lists cards in the order of their first save", async () => {
    const repository = new InMemoryCardRepository();
    const firstCard = aCard().withId("card-1").build();
    const secondCard = aCard().withId("card-2").build();
    await repository.save(firstCard);
    await repository.save(secondCard);

    await repository.save(firstCard);

    expect(await repository.findAllByOwner("user-1")).toEqual([firstCard, secondCard]);
  });
});
