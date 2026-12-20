import { describe, expect, it } from "vitest";
import { Card } from "../../../src/domain/card/Card";
import { Measure } from "../../../src/domain/evaluation/Measure";
import { ModulePath } from "../../../src/domain/card/ModulePath";
import { Tags } from "../../../src/domain/card/Tags";
import { Threshold } from "../../../src/domain/card/Threshold";
import { CardAlreadyStabilizedError } from "../../../src/domain/errors/domainErrors";
import { CalendarDay } from "../../../src/domain/time/CalendarDay";
import { findMetric } from "../../../src/domain/metric/metricCatalog";
import { aCard } from "../../support/cardBuilder";

const TODAY = CalendarDay.fromIsoString("2026-12-20");

describe("Code review domain", () => {
  describe("Card", () => {
    it("starts a new card at LEVEL_1 with no last review date", () => {
      const card = Card.create({
        id: "card-1",
        ownerId: "user-1",
        module: ModulePath.of("src/example.ts"),
        metric: findMetric("CYCLOMATIC_COMPLEXITY"),
        threshold: Threshold.of(10),
        tags: Tags.empty()
      });

      expect(card.level.code).toBe("LEVEL_1");
      expect(card.lastReviewDay).toBeNull();
    });

    it("recognises its owner", () => {
      const card = aCard().withOwner("user-1").build();

      expect(card.belongsTo("user-1")).toBe(true);
    });

    it("rejects a different user as owner", () => {
      const card = aCard().withOwner("user-1").build();

      expect(card.belongsTo("user-2")).toBe(false);
    });

    it("evaluates a measure without changing its own state", () => {
      const card = aCard().withLevel("LEVEL_3").build();

      const evaluation = card.evaluate(Measure.of(12));

      expect(evaluation.conformity).toBe("MINOR_DEVIATION");
      expect(card.level.code).toBe("LEVEL_3");
      expect(card.lastReviewDay).toBeNull();
    });

    it("advances one level on a conforming review", () => {
      const card = aCard().withLevel("LEVEL_3").build();

      const result = card.review({ measure: Measure.of(5), forceConformity: false, reviewDay: TODAY });

      expect(result.previousLevel.code).toBe("LEVEL_3");
      expect(card.level.code).toBe("LEVEL_4");
    });

    it("steps back one level on a minor deviation", () => {
      const card = aCard().withLevel("LEVEL_3").build();

      card.review({ measure: Measure.of(12), forceConformity: false, reviewDay: TODAY });

      expect(card.level.code).toBe("LEVEL_2");
    });

    it("resets to LEVEL_1 on a major deviation", () => {
      const card = aCard().withLevel("LEVEL_3").build();

      card.review({ measure: Measure.of(13), forceConformity: false, reviewDay: TODAY });

      expect(card.level.code).toBe("LEVEL_1");
    });

    it("stays at LEVEL_1 when stepping back on a minor deviation", () => {
      const card = aCard().withLevel("LEVEL_1").build();

      card.review({ measure: Measure.of(12), forceConformity: false, reviewDay: TODAY });

      expect(card.level.code).toBe("LEVEL_1");
    });

    it("stabilizes after a conforming review at LEVEL_6", () => {
      const card = aCard().withLevel("LEVEL_6").build();

      card.review({ measure: Measure.of(5), forceConformity: false, reviewDay: TODAY });

      expect(card.level.code).toBe("STABILIZED");
    });

    it("treats forced conformity as conforming when the measure deviates", () => {
      const card = aCard().withLevel("LEVEL_2").build();

      const result = card.review({ measure: Measure.of(13), forceConformity: true, reviewDay: TODAY });

      expect(result.waived).toBe(true);
      expect(card.level.code).toBe("LEVEL_3");
    });

    it("does not mark a conforming review as waived", () => {
      const card = aCard().build();

      const result = card.review({ measure: Measure.of(5), forceConformity: true, reviewDay: TODAY });

      expect(result.waived).toBe(false);
    });

    it("records the review day after a review", () => {
      const card = aCard().build();

      card.review({ measure: Measure.of(5), forceConformity: false, reviewDay: TODAY });

      expect(card.lastReviewDay?.toIsoString()).toBe("2026-12-20");
    });

    it("refuses to review a stabilized card", () => {
      const card = aCard().withLevel("STABILIZED").build();

      expect(() => card.review({ measure: Measure.of(5), forceConformity: false, reviewDay: TODAY })).toThrow(
        CardAlreadyStabilizedError
      );
    });

    describe("isDueOn", () => {
      it("considers a never-reviewed card due", () => {
        const card = aCard().build();

        expect(card.isDueOn(TODAY)).toBe(true);
      });

      it("never proposes a stabilized card", () => {
        const yesterday = TODAY.minusDays(1);
        const card = aCard().withLevel("STABILIZED").lastReviewedOn(yesterday).build();

        expect(card.isDueOn(TODAY)).toBe(false);
      });

      it("proposes a LEVEL_1 card one day after its last review", () => {
        const yesterday = TODAY.minusDays(1);
        const card = aCard().withLevel("LEVEL_1").lastReviewedOn(yesterday).build();

        expect(card.isDueOn(TODAY)).toBe(true);
      });

      it("withholds a LEVEL_2 card one day after its last review", () => {
        const yesterday = TODAY.minusDays(1);
        const card = aCard().withLevel("LEVEL_2").lastReviewedOn(yesterday).build();

        expect(card.isDueOn(TODAY)).toBe(false);
      });

      it("proposes a LEVEL_2 card exactly when its delay has elapsed", () => {
        const twoDaysAgo = TODAY.minusDays(2);
        const card = aCard().withLevel("LEVEL_2").lastReviewedOn(twoDaysAgo).build();

        expect(card.isDueOn(TODAY)).toBe(true);
      });

      it("uses the post-review level to compute the next due date", () => {
        const card = aCard().withLevel("LEVEL_2").lastReviewedOn(TODAY.minusDays(2)).build();

        card.review({ measure: Measure.of(5), forceConformity: false, reviewDay: TODAY });

        expect(card.isDueOn(TODAY.plusDays(2))).toBe(false);
        expect(card.isDueOn(TODAY.plusDays(3))).toBe(true);
      });
    });
  });
});
