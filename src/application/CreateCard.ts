import { Card } from "../domain/card/Card";
import { ModulePath } from "../domain/card/ModulePath";
import { Tags } from "../domain/card/Tags";
import { Threshold } from "../domain/card/Threshold";
import { findMetric } from "../domain/metric/metricCatalog";
import { CardRepository } from "../domain/ports/CardRepository";
import { CurrentUser } from "../domain/ports/CurrentUser";
import { IdGenerator } from "../domain/ports/IdGenerator";

export interface CreateCardCommand {
  readonly module: string;
  readonly metricCode: string;
  readonly threshold: number;
  readonly tags: readonly string[];
}

export class CreateCard {
  constructor(
    private readonly cards: CardRepository,
    private readonly currentUser: CurrentUser,
    private readonly idGenerator: IdGenerator
  ) {}

  async execute(command: CreateCardCommand): Promise<Card> {
    const metric = findMetric(command.metricCode);
    const module = ModulePath.of(command.module);
    const threshold = Threshold.of(command.threshold);
    const tags = Tags.from(command.tags);
    const card = Card.create({
      id: this.idGenerator.generate(),
      ownerId: this.currentUser.id(),
      module,
      metric,
      threshold,
      tags
    });
    await this.cards.save(card);
    return card;
  }
}
