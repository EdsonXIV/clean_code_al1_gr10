import { Card } from "../card/Card";
import { CardId } from "../card/CardId";
import { UserId } from "../user/UserId";

export interface CardRepository {
  save(card: Card): Promise<void>;
  findById(id: CardId): Promise<Card | undefined>;
  findAllByOwner(ownerId: UserId): Promise<Card[]>;
}
