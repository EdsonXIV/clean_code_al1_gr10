import { Card } from "../../src/domain/card/Card";
import { CardId } from "../../src/domain/card/CardId";
import { Level } from "../../src/domain/card/Level";
import { ModulePath } from "../../src/domain/card/ModulePath";
import { Tags } from "../../src/domain/card/Tags";
import { Threshold } from "../../src/domain/card/Threshold";
import { findMetric } from "../../src/domain/metric/metricCatalog";
import { CalendarDay } from "../../src/domain/time/CalendarDay";
import { UserId } from "../../src/domain/user/UserId";

const DEFAULT_CARD_ID: CardId = "card-1";
const DEFAULT_OWNER_ID: UserId = "user-1";
const DEFAULT_MODULE_PATH = "src/example.ts";
const DEFAULT_METRIC_CODE = "CYCLOMATIC_COMPLEXITY";
const DEFAULT_THRESHOLD = 10;
const DEFAULT_LEVEL_CODE = "LEVEL_1";

interface BuilderState {
  readonly id: CardId;
  readonly ownerId: UserId;
  readonly modulePath: string;
  readonly metricCode: string;
  readonly thresholdValue: number;
  readonly tagValues: readonly string[];
  readonly levelCode: string;
  readonly lastReviewDay: CalendarDay | null;
}

class CardBuilder {
  constructor(private readonly state: BuilderState) {}

  withId(id: CardId): CardBuilder {
    return new CardBuilder({ ...this.state, id });
  }

  withOwner(ownerId: UserId): CardBuilder {
    return new CardBuilder({ ...this.state, ownerId });
  }

  withMetric(metricCode: string): CardBuilder {
    return new CardBuilder({ ...this.state, metricCode });
  }

  withThreshold(thresholdValue: number): CardBuilder {
    return new CardBuilder({ ...this.state, thresholdValue });
  }

  withTags(tagValues: readonly string[]): CardBuilder {
    return new CardBuilder({ ...this.state, tagValues });
  }

  withLevel(levelCode: string): CardBuilder {
    return new CardBuilder({ ...this.state, levelCode });
  }

  lastReviewedOn(day: CalendarDay): CardBuilder {
    return new CardBuilder({ ...this.state, lastReviewDay: day });
  }

  build(): Card {
    return Card.restore({
      id: this.state.id,
      ownerId: this.state.ownerId,
      module: ModulePath.of(this.state.modulePath),
      metric: findMetric(this.state.metricCode),
      threshold: Threshold.of(this.state.thresholdValue),
      tags: Tags.from(this.state.tagValues),
      level: Level.fromCode(this.state.levelCode),
      lastReviewDay: this.state.lastReviewDay
    });
  }
}

export function aCard(): CardBuilder {
  return new CardBuilder({
    id: DEFAULT_CARD_ID,
    ownerId: DEFAULT_OWNER_ID,
    modulePath: DEFAULT_MODULE_PATH,
    metricCode: DEFAULT_METRIC_CODE,
    thresholdValue: DEFAULT_THRESHOLD,
    tagValues: [],
    levelCode: DEFAULT_LEVEL_CODE,
    lastReviewDay: null
  });
}
