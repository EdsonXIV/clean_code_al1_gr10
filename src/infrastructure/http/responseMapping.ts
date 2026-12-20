import { CardReviewOutcome } from "../../application/ReviewCard";
import { StartedReviewSession } from "../../application/StartReviewSession";
import { Card } from "../../domain/card/Card";
import { LevelCode } from "../../domain/card/Level";
import { Conformity } from "../../domain/evaluation/Conformity";
import { Evaluation } from "../../domain/evaluation/Evaluation";
import { Comparison } from "../../domain/metric/Comparison";
import { Metric } from "../../domain/metric/Metric";

interface MetricResponse {
  readonly code: string;
  readonly label: string;
  readonly unit: string;
  readonly comparison: Comparison;
}

interface CardResponse {
  readonly id: string;
  readonly module: string;
  readonly metric: string;
  readonly threshold: number;
  readonly tags: readonly string[];
  readonly level: LevelCode;
  readonly lastReviewDate: string | null;
}

interface EvaluationResponse {
  readonly measuredValue: number;
  readonly threshold: number;
  readonly comparison: Comparison;
  readonly deviationRate: number;
  readonly conformity: Conformity;
}

interface ReviewSessionResponse {
  readonly date: string;
  readonly cards: readonly CardResponse[];
}

interface ReviewOutcomeResponse {
  readonly card: CardResponse;
  readonly evaluation: EvaluationResponse;
  readonly previousLevel: LevelCode;
  readonly waived: boolean;
}

export function toMetricResponse(metric: Metric): MetricResponse {
  return {
    code: metric.code,
    label: metric.label,
    unit: metric.unit,
    comparison: metric.comparison
  };
}

export function toCardResponse(card: Card): CardResponse {
  return {
    id: card.id,
    module: card.module.value,
    metric: card.metric.code,
    threshold: card.threshold.value,
    tags: card.tags.values,
    level: card.level.code,
    lastReviewDate: card.lastReviewDay?.toIsoString() ?? null
  };
}

export function toEvaluationResponse(evaluation: Evaluation): EvaluationResponse {
  return {
    measuredValue: evaluation.measure.value,
    threshold: evaluation.threshold.value,
    comparison: evaluation.comparison,
    deviationRate: evaluation.deviation.rate,
    conformity: evaluation.conformity
  };
}

export function toReviewSessionResponse(session: StartedReviewSession): ReviewSessionResponse {
  return {
    date: session.day.toIsoString(),
    cards: session.cards.map(toCardResponse)
  };
}

export function toReviewOutcomeResponse(outcome: CardReviewOutcome): ReviewOutcomeResponse {
  return {
    card: toCardResponse(outcome.card),
    evaluation: toEvaluationResponse(outcome.evaluation),
    previousLevel: outcome.previousLevel.code,
    waived: outcome.waived
  };
}
