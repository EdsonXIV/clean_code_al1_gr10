import { CardId } from "../domain/card/CardId";
import { Evaluation } from "../domain/evaluation/Evaluation";
import { Measure } from "../domain/evaluation/Measure";
import { CardRepository } from "../domain/ports/CardRepository";
import { CurrentUser } from "../domain/ports/CurrentUser";
import { findOwnedCard } from "./findOwnedCard";

export class EvaluateMeasure {
  constructor(
    private readonly cards: CardRepository,
    private readonly currentUser: CurrentUser
  ) {}

  async execute(cardId: CardId, measuredValue: number): Promise<Evaluation> {
    const card = await findOwnedCard(this.cards, cardId, this.currentUser.id());
    const measure = Measure.of(measuredValue);
    return card.evaluate(measure);
  }
}
