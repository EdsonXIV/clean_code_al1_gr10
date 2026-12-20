import { Card } from "../../domain/card/Card";
import { Level } from "../../domain/card/Level";
import { ModulePath } from "../../domain/card/ModulePath";
import { Tags } from "../../domain/card/Tags";
import { Threshold } from "../../domain/card/Threshold";
import { findMetric } from "../../domain/metric/metricCatalog";
import { IdGenerator } from "../../domain/ports/IdGenerator";
import { CalendarDay } from "../../domain/time/CalendarDay";
import { UserId } from "../../domain/user/UserId";

interface SeedCardDefinition {
  readonly module: string;
  readonly metricCode: string;
  readonly threshold: number;
  readonly levelCode: string;
  readonly daysSinceLastReview: number | null;
  readonly tags: readonly string[];
}

const SEED_CARDS: readonly SeedCardDefinition[] = [
  {
    module: "src/order/OrderService.ts",
    metricCode: "CYCLOMATIC_COMPLEXITY",
    threshold: 10,
    levelCode: "LEVEL_1",
    daysSinceLastReview: null,
    tags: ["back", "domain"]
  },
  {
    module: "src/order/OrderController.ts",
    metricCode: "FUNCTION_LENGTH",
    threshold: 30,
    levelCode: "LEVEL_2",
    daysSinceLastReview: 2,
    tags: ["back", "api"]
  },
  {
    module: "src/payment/",
    metricCode: "TEST_COVERAGE",
    threshold: 80,
    levelCode: "LEVEL_3",
    daysSinceLastReview: 1,
    tags: ["back"]
  },
  {
    module: "src/ui/Cart.tsx",
    metricCode: "PARAMETER_COUNT",
    threshold: 4,
    levelCode: "LEVEL_6",
    daysSinceLastReview: 13,
    tags: ["front"]
  },
  {
    module: "src/shared/",
    metricCode: "DUPLICATION_RATE",
    threshold: 5,
    levelCode: "STABILIZED",
    daysSinceLastReview: 20,
    tags: ["back", "shared"]
  }
];

export function createInitialCards(
  today: CalendarDay,
  ownerId: UserId,
  idGenerator: IdGenerator
): Card[] {
  return SEED_CARDS.map(seed =>
    Card.restore({
      id: idGenerator.generate(),
      ownerId,
      module: ModulePath.of(seed.module),
      metric: findMetric(seed.metricCode),
      threshold: Threshold.of(seed.threshold),
      tags: Tags.from(seed.tags),
      level: Level.fromCode(seed.levelCode),
      lastReviewDay: seed.daysSinceLastReview === null ? null : today.minusDays(seed.daysSinceLastReview)
    })
  );
}
