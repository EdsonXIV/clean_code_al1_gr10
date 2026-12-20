import { describe, expect, it } from "vitest";
import { Measure } from "../../../src/domain/evaluation/Measure";
import { findMetric } from "../../../src/domain/metric/metricCatalog";
import { CalendarDay } from "../../../src/domain/time/CalendarDay";
import {
  toCardResponse,
  toEvaluationResponse,
  toMetricResponse,
  toReviewOutcomeResponse,
  toReviewSessionResponse
} from "../../../src/infrastructure/http/responseMapping";
import { aCard } from "../../support/cardBuilder";

const REVIEW_DAY = CalendarDay.fromIsoString("2026-12-20");
const THRESHOLD_OF_TEN = 10;
const MINOR_DEVIATION_MEASURE = Measure.of(12);

function aReviewedCard() {
  return aCard()
    .withId("card-1")
    .withMetric("CYCLOMATIC_COMPLEXITY")
    .withThreshold(THRESHOLD_OF_TEN)
    .withTags(["back"])
    .withLevel("LEVEL_2")
    .lastReviewedOn(REVIEW_DAY)
    .build();
}

describe("responseMapping", () => {
  it("maps a metric to the Metric schema", () => {
    const response = toMetricResponse(findMetric("TEST_COVERAGE"));

    expect(response).toEqual({
      code: "TEST_COVERAGE",
      label: "Couverture de test",
      unit: "%",
      comparison: "AT_LEAST"
    });
  });

  it("maps a reviewed card to the Card schema", () => {
    const response = toCardResponse(aReviewedCard());

    expect(response).toEqual({
      id: "card-1",
      module: "src/example.ts",
      metric: "CYCLOMATIC_COMPLEXITY",
      threshold: 10,
      tags: ["back"],
      level: "LEVEL_2",
      lastReviewDate: "2026-12-20"
    });
  });

  it("maps a card never reviewed with a null review date and empty tags", () => {
    const response = toCardResponse(aCard().build());

    expect(response.lastReviewDate).toBeNull();
    expect(response.tags).toEqual([]);
  });

  it("maps an evaluation to the Evaluation schema", () => {
    const evaluation = aReviewedCard().evaluate(MINOR_DEVIATION_MEASURE);

    const response = toEvaluationResponse(evaluation);

    expect(response).toEqual({
      measuredValue: 12,
      threshold: 10,
      comparison: "AT_MOST",
      deviationRate: 0.2,
      conformity: "MINOR_DEVIATION"
    });
  });

  it("maps a started review session to the ReviewSession schema", () => {
    const card = aReviewedCard();

    const response = toReviewSessionResponse({ day: REVIEW_DAY, cards: [card] });

    expect(response).toEqual({ date: "2026-12-20", cards: [toCardResponse(card)] });
  });

  it("maps a review outcome to the ReviewOutcome schema", () => {
    const card = aCard().withThreshold(THRESHOLD_OF_TEN).withLevel("LEVEL_3").build();
    const reviewResult = card.review({
      measure: MINOR_DEVIATION_MEASURE,
      forceConformity: false,
      reviewDay: REVIEW_DAY
    });

    const response = toReviewOutcomeResponse({ ...reviewResult, card });

    expect(response).toEqual({
      card: toCardResponse(card),
      evaluation: toEvaluationResponse(reviewResult.evaluation),
      previousLevel: "LEVEL_3",
      waived: false
    });
  });
});
