import { Card } from "../../domain/card/Card";
import { CardId } from "../../domain/card/CardId";
import { CardRepository } from "../../domain/ports/CardRepository";
import { UserId } from "../../domain/user/UserId";

export class InMemoryCardRepository implements CardRepository {
  private readonly cardsById = new Map<CardId, Card>();

  constructor(initialCards: readonly Card[] = []) {
    initialCards.forEach((card) => this.cardsById.set(card.id, card));
  }

  async save(card: Card): Promise<void> {
    this.cardsById.set(card.id, card);
  }

  async findById(id: CardId): Promise<Card | undefined> {
    return this.cardsById.get(id);
  }

  async findAllByOwner(ownerId: UserId): Promise<Card[]> {
    return [...this.cardsById.values()].filter((card) => card.belongsTo(ownerId));
  }
}
