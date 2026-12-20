import { Card } from "../domain/card/Card";
import { CardRepository } from "../domain/ports/CardRepository";
import { CurrentUser } from "../domain/ports/CurrentUser";

export class ListCards {
  constructor(
    private readonly cards: CardRepository,
    private readonly currentUser: CurrentUser
  ) {}

  async execute(wantedTags: readonly string[]): Promise<Card[]> {
    const ownerCards = await this.cards.findAllByOwner(this.currentUser.id());
    if (wantedTags.length === 0) {
      return ownerCards;
    }
    return ownerCards.filter((card) => card.tags.containsAnyOf(wantedTags));
  }
}
