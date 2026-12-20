import { CardAlreadyStabilizedError } from "../errors/domainErrors";
import { Conformity } from "../evaluation/Conformity";
import { Evaluation } from "../evaluation/Evaluation";
import { Measure } from "../evaluation/Measure";
import { ReviewResult } from "../evaluation/ReviewResult";
import { Metric } from "../metric/Metric";
import { CalendarDay } from "../time/CalendarDay";
import { UserId } from "../user/UserId";
import { CardId } from "./CardId";
import { Level } from "./Level";
import { ModulePath } from "./ModulePath";
import { Tags } from "./Tags";
import { Threshold } from "./Threshold";

export interface NewCardProperties {
  readonly id: CardId;
  readonly ownerId: UserId;
  readonly module: ModulePath;
  readonly metric: Metric;
  readonly threshold: Threshold;
  readonly tags: Tags;
}

export interface CardProperties extends NewCardProperties {
  readonly level: Level;
  readonly lastReviewDay: CalendarDay | null;
}

export interface CardReview {
  readonly measure: Measure;
  readonly forceConformity: boolean;
  readonly reviewDay: CalendarDay;
}

type LevelTransition = (level: Level) => Level;

const LEVEL_TRANSITIONS: Record<Conformity, LevelTransition> = {
  CONFORM: level => level.next(),
  MINOR_DEVIATION: level => level.previous(),
  MAJOR_DEVIATION: () => Level.first()
};

export class Card {
  private readonly cardId: CardId;
  private readonly cardOwnerId: UserId;
  private readonly cardModule: ModulePath;
  private readonly cardMetric: Metric;
  private readonly cardThreshold: Threshold;
  private readonly cardTags: Tags;
  private cardLevel: Level;
  private cardLastReviewDay: CalendarDay | null;

  private constructor(properties: CardProperties) {
    this.cardId = properties.id;
    this.cardOwnerId = properties.ownerId;
    this.cardModule = properties.module;
    this.cardMetric = properties.metric;
    this.cardThreshold = properties.threshold;
    this.cardTags = properties.tags;
    this.cardLevel = properties.level;
    this.cardLastReviewDay = properties.lastReviewDay;
  }

  static create(properties: NewCardProperties): Card {
    return new Card({
      ...properties,
      level: Level.first(),
      lastReviewDay: null
    });
  }

  static restore(properties: CardProperties): Card {
    return new Card(properties);
  }

  get id(): CardId {
    return this.cardId;
  }

  get ownerId(): UserId {
    return this.cardOwnerId;
  }

  get module(): ModulePath {
    return this.cardModule;
  }

  get metric(): Metric {
    return this.cardMetric;
  }

  get threshold(): Threshold {
    return this.cardThreshold;
  }

  get tags(): Tags {
    return this.cardTags;
  }

  get level(): Level {
    return this.cardLevel;
  }

  get lastReviewDay(): CalendarDay | null {
    return this.cardLastReviewDay;
  }

  belongsTo(userId: UserId): boolean {
    return this.cardOwnerId === userId;
  }

  evaluate(measure: Measure): Evaluation {
    return Evaluation.of(measure, this.cardThreshold, this.cardMetric.comparison);
  }

  review(cardReview: CardReview): ReviewResult {
    if (this.cardLevel.isStabilized()) {
      throw new CardAlreadyStabilizedError();
    }
    const evaluation = this.evaluate(cardReview.measure);
    const waived = cardReview.forceConformity && !evaluation.isConform();
    const previousLevel = this.cardLevel;
    const effectiveConformity: Conformity = waived ? "CONFORM" : evaluation.conformity;
    this.cardLevel = LEVEL_TRANSITIONS[effectiveConformity](this.cardLevel);
    this.cardLastReviewDay = cardReview.reviewDay;
    return { evaluation, previousLevel, waived };
  }

  isDueOn(day: CalendarDay): boolean {
    if (this.cardLastReviewDay === null) {
      return true;
    }
    if (this.cardLevel.isStabilized()) {
      return false;
    }
    return day.isOnOrAfter(this.cardLastReviewDay.plusDays(this.cardLevel.delayInDays()));
  }
}
