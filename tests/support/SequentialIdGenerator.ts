import { IdGenerator } from "../../src/domain/ports/IdGenerator";

const ID_PREFIX = "id-";

export class SequentialIdGenerator implements IdGenerator {
  private generatedCount = 0;

  generate(): string {
    this.generatedCount += 1;
    return `${ID_PREFIX}${this.generatedCount}`;
  }
}
