import { Card } from "../domain/card/Card";
import { CardId } from "../domain/card/CardId";
import { CardRepository } from "../domain/ports/CardRepository";
import { UserId } from "../domain/user/UserId";
import { CardNotFoundError } from "./applicationErrors";

export async function findOwnedCard(
  cards: CardRepository,
  cardId: CardId,
  ownerId: UserId
): Promise<Card> {
  const card = await cards.findById(cardId);
  if (card === undefined || !card.belongsTo(ownerId)) {
    throw new CardNotFoundError(cardId);
  }
  return card;
}
