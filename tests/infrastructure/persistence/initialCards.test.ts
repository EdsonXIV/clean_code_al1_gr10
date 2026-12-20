import { describe, expect, it } from "vitest";
import { createInitialCards } from "../../../src/infrastructure/persistence/initialCards";
import { IdGenerator } from "../../../src/domain/ports/IdGenerator";
import { CalendarDay } from "../../../src/domain/time/CalendarDay";
import { UserId } from "../../../src/domain/user/UserId";

const TODAY = CalendarDay.fromIsoString("2026-12-20");
const OWNER_ID: UserId = "user-1";
const EXPECTED_SEED_COUNT = 5;
const EXPECTED_DUE_TODAY = 3;

function sequentialIds(): IdGenerator {
  let counter = 0;
  return {
    generate: () => {
      counter += 1;
      return `seed-${counter}`;
    }
  };
}

describe("Code review domain", () => {
  describe("createInitialCards", () => {
    it("creates the five seeded cards in the PDF order", () => {
      const cards = createInitialCards(TODAY, OWNER_ID, sequentialIds());

      expect(cards.map(card => card.module.value)).toEqual([
        "src/order/OrderService.ts",
        "src/order/OrderController.ts",
        "src/payment/",
        "src/ui/Cart.tsx",
        "src/shared/"
      ]);
      expect(cards).toHaveLength(EXPECTED_SEED_COUNT);
    });

    it("sets the level of each seeded card", () => {
      const cards = createInitialCards(TODAY, OWNER_ID, sequentialIds());

      expect(cards.map(card => card.level.code)).toEqual([
        "LEVEL_1",
        "LEVEL_2",
        "LEVEL_3",
        "LEVEL_6",
        "STABILIZED"
      ]);
    });

    it("anchors the last review date relative to today", () => {
      const cards = createInitialCards(TODAY, OWNER_ID, sequentialIds());

      expect(cards[0]?.lastReviewDay).toBeNull();
      expect(cards[1]?.lastReviewDay?.toIsoString()).toBe(TODAY.minusDays(2).toIsoString());
      expect(cards[2]?.lastReviewDay?.toIsoString()).toBe(TODAY.minusDays(1).toIsoString());
      expect(cards[3]?.lastReviewDay?.toIsoString()).toBe(TODAY.minusDays(13).toIsoString());
      expect(cards[4]?.lastReviewDay?.toIsoString()).toBe(TODAY.minusDays(20).toIsoString());
    });

    it("assigns an id from the generator to each card", () => {
      const cards = createInitialCards(TODAY, OWNER_ID, sequentialIds());

      expect(cards.map(card => card.id)).toEqual(["seed-1", "seed-2", "seed-3", "seed-4", "seed-5"]);
    });

    it("has exactly three cards due on day J", () => {
      const cards = createInitialCards(TODAY, OWNER_ID, sequentialIds());

      const dueToday = cards.filter(card => card.isDueOn(TODAY));

      expect(dueToday).toHaveLength(EXPECTED_DUE_TODAY);
    });
  });
});
