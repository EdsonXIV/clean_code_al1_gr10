import { describe, expect, it } from "vitest";
import { ListCards } from "../../src/application/ListCards";
import { FixedCurrentUser } from "../../src/infrastructure/user/FixedCurrentUser";
import { InMemoryCardRepository } from "../../src/infrastructure/persistence/InMemoryCardRepository";
import { aCard } from "../support/cardBuilder";

const OWNER_ID = "owner-1";
const OTHER_OWNER_ID = "owner-2";

const backCard = aCard().withId("card-1").withOwner(OWNER_ID).withTags(["back"]).build();
const domainCard = aCard().withId("card-2").withOwner(OWNER_ID).withTags(["domain"]).build();
const untaggedCard = aCard().withId("card-3").withOwner(OWNER_ID).build();
const otherOwnerCard = aCard().withId("card-4").withOwner(OTHER_OWNER_ID).withTags(["back"]).build();

function listCardsOverAllCards(): ListCards {
  const cards = new InMemoryCardRepository([backCard, domainCard, untaggedCard, otherOwnerCard]);
  return new ListCards(cards, new FixedCurrentUser(OWNER_ID));
}

describe("ListCards", () => {
  it("lists every card of the current user in creation order when no tag is wanted", async () => {
    const listCards = listCardsOverAllCards();

    const cards = await listCards.execute([]);

    expect(cards).toEqual([backCard, domainCard, untaggedCard]);
  });

  it("lists the cards holding at least one of the wanted tags", async () => {
    const listCards = listCardsOverAllCards();

    const cards = await listCards.execute(["back", "domain"]);

    expect(cards).toEqual([backCard, domainCard]);
  });

  it("matches tags exactly and with case sensitivity", async () => {
    const listCards = listCardsOverAllCards();

    const cards = await listCards.execute(["Back", "bac"]);

    expect(cards).toEqual([]);
  });

  it("lists stabilized cards too", async () => {
    const stabilizedCard = aCard().withOwner(OWNER_ID).withLevel("STABILIZED").build();
    const listCards = new ListCards(
      new InMemoryCardRepository([stabilizedCard]),
      new FixedCurrentUser(OWNER_ID)
    );

    const cards = await listCards.execute([]);

    expect(cards).toEqual([stabilizedCard]);
  });
});
