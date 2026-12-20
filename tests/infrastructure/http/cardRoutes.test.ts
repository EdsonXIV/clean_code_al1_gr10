import request from "supertest";
import { describe, expect, it } from "vitest";
import { DEFAULT_USER_ID } from "../../../src/infrastructure/user/FixedCurrentUser";
import { aCard } from "../../support/cardBuilder";
import { createTestApp } from "../../support/createTestApp";

const VALID_CARD_DATA = {
  module: "src/order/OrderService.ts",
  metric: "CYCLOMATIC_COMPLEXITY",
  threshold: 10,
  tags: ["back"]
};

const UNKNOWN_CARD_ID = "0b7c5e0a-0000-4000-8000-000000000099";

function ownedCard(id: string, tags: readonly string[] = []) {
  return aCard()
    .withId(id)
    .withOwner(DEFAULT_USER_ID)
    .withMetric("CYCLOMATIC_COMPLEXITY")
    .withThreshold(10)
    .withTags(tags)
    .withLevel("LEVEL_3")
    .build();
}

describe("cardRoutes", () => {
  describe("POST /cards", () => {
    it("answers 201 with the created card at level one, never reviewed", async () => {
      const { app } = createTestApp();

      const response = await request(app).post("/cards").send(VALID_CARD_DATA);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        id: "id-1",
        module: "src/order/OrderService.ts",
        metric: "CYCLOMATIC_COMPLEXITY",
        threshold: 10,
        tags: ["back"],
        level: "LEVEL_1",
        lastReviewDate: null
      });
    });

    it("creates a card with empty tags when tags are absent", async () => {
      const { app } = createTestApp();
      const { tags: omittedTags, ...cardDataWithoutTags } = VALID_CARD_DATA;

      const response = await request(app).post("/cards").send(cardDataWithoutTags);

      expect(response.status).toBe(201);
      expect(response.body.tags).toEqual([]);
    });

    it.each([
      ["module is missing", { ...VALID_CARD_DATA, module: undefined }, 'Field "module" is required'],
      ["module is blank", { ...VALID_CARD_DATA, module: "  " }, "Module must not be empty"],
      ["metric is missing", { ...VALID_CARD_DATA, metric: undefined }, 'Field "metric" is required'],
      ["metric is unknown", { ...VALID_CARD_DATA, metric: "BUS_FACTOR" }, 'Unknown metric "BUS_FACTOR"'],
      ["threshold is a string", { ...VALID_CARD_DATA, threshold: "10" }, 'Field "threshold" must be a number'],
      ["threshold is zero", { ...VALID_CARD_DATA, threshold: 0 }, "Threshold must be a number greater than 0"],
      ["tags is not an array", { ...VALID_CARD_DATA, tags: "back" }, 'Field "tags" must be an array of strings']
    ])("answers 400 when %s", async (situation, cardData, expectedMessage) => {
      const { app } = createTestApp();

      const response = await request(app).post("/cards").send(cardData);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: expectedMessage });
    });

    it("answers 400 when the body is not readable JSON", async () => {
      const { app } = createTestApp();

      const response = await request(app)
        .post("/cards")
        .set("Content-Type", "application/json")
        .send('{"module": ');

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: "Malformed JSON body" });
    });
  });

  describe("GET /cards", () => {
    it("answers 200 with every card in creation order when no tag is given", async () => {
      const { app } = createTestApp([ownedCard("card-1", ["back"]), ownedCard("card-2", ["front"])]);

      const response = await request(app).get("/cards");

      expect(response.status).toBe(200);
      expect(response.body.map((card: { id: string }) => card.id)).toEqual(["card-1", "card-2"]);
    });

    it("answers the cards holding one of the repeated tags", async () => {
      const { app } = createTestApp([
        ownedCard("card-1", ["back"]),
        ownedCard("card-2", ["front"]),
        ownedCard("card-3", ["domain"])
      ]);

      const response = await request(app).get("/cards?tags=back&tags=domain");

      expect(response.body.map((card: { id: string }) => card.id)).toEqual(["card-1", "card-3"]);
    });

    it("answers the cards holding a single given tag", async () => {
      const { app } = createTestApp([ownedCard("card-1", ["back"]), ownedCard("card-2", ["front"])]);

      const response = await request(app).get("/cards?tags=front");

      expect(response.body.map((card: { id: string }) => card.id)).toEqual(["card-2"]);
    });

    it("answers stabilized cards with their level", async () => {
      const stabilizedCard = aCard().withOwner(DEFAULT_USER_ID).withLevel("STABILIZED").build();
      const { app } = createTestApp([stabilizedCard]);

      const response = await request(app).get("/cards");

      expect(response.body[0].level).toBe("STABILIZED");
    });
  });

  describe("POST /cards/{cardId}/evaluation", () => {
    it("answers 200 with the evaluation of the measure", async () => {
      const { app } = createTestApp([ownedCard("card-1")]);

      const response = await request(app).post("/cards/card-1/evaluation").send({ measuredValue: 13 });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        measuredValue: 13,
        threshold: 10,
        comparison: "AT_MOST",
        deviationRate: 0.3,
        conformity: "MAJOR_DEVIATION"
      });
    });

    it("changes nothing on the card", async () => {
      const { app } = createTestApp([ownedCard("card-1")]);

      await request(app).post("/cards/card-1/evaluation").send({ measuredValue: 13 });

      const cardsResponse = await request(app).get("/cards");
      expect(cardsResponse.body[0].level).toBe("LEVEL_3");
      expect(cardsResponse.body[0].lastReviewDate).toBeNull();
    });

    it("answers 400 when the measured value is missing", async () => {
      const { app } = createTestApp([ownedCard("card-1")]);

      const response = await request(app).post("/cards/card-1/evaluation").send({});

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: 'Field "measuredValue" is required' });
    });

    it("answers 400 when the measured value is negative", async () => {
      const { app } = createTestApp([ownedCard("card-1")]);

      const response = await request(app).post("/cards/card-1/evaluation").send({ measuredValue: -1 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: "Measured value must be a number greater than or equal to 0"
      });
    });

    it("answers 404 for an unknown card", async () => {
      const { app } = createTestApp();

      const response = await request(app)
        .post(`/cards/${UNKNOWN_CARD_ID}/evaluation`)
        .send({ measuredValue: 1 });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: `Card "${UNKNOWN_CARD_ID}" not found` });
    });

    it("answers 404 for the card of another user", async () => {
      const otherUserCard = aCard().withId("card-9").withOwner("someone-else").build();
      const { app } = createTestApp([otherUserCard]);

      const response = await request(app).post("/cards/card-9/evaluation").send({ measuredValue: 1 });

      expect(response.status).toBe(404);
    });

    it("answers 404 for an id that is not a UUID", async () => {
      const { app } = createTestApp();

      const response = await request(app).post("/cards/not-a-uuid/evaluation").send({ measuredValue: 1 });

      expect(response.status).toBe(404);
    });
  });

  describe("PATCH /cards/{cardId}/review", () => {
    it("answers 200 with the review outcome", async () => {
      const { app } = createTestApp([ownedCard("card-1", ["back"])]);
      await request(app).post("/review-sessions").send({ date: "2026-12-20" });

      const response = await request(app).patch("/cards/card-1/review").send({ measuredValue: 12 });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        card: {
          id: "card-1",
          module: "src/example.ts",
          metric: "CYCLOMATIC_COMPLEXITY",
          threshold: 10,
          tags: ["back"],
          level: "LEVEL_2",
          lastReviewDate: "2026-12-20"
        },
        evaluation: {
          measuredValue: 12,
          threshold: 10,
          comparison: "AT_MOST",
          deviationRate: 0.2,
          conformity: "MINOR_DEVIATION"
        },
        previousLevel: "LEVEL_3",
        waived: false
      });
    });

    it("waives a non conform measure when conformity is forced", async () => {
      const { app } = createTestApp([ownedCard("card-1")]);
      await request(app).post("/review-sessions").send({});

      const response = await request(app)
        .patch("/cards/card-1/review")
        .send({ measuredValue: 50, forceConformity: true });

      expect(response.body.card.level).toBe("LEVEL_4");
      expect(response.body.waived).toBe(true);
    });

    it("answers 400 when no review session has been started", async () => {
      const { app } = createTestApp([ownedCard("card-1")]);

      const response = await request(app).patch("/cards/card-1/review").send({ measuredValue: 12 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: "No review session has been started" });
    });

    it("answers 400 when the card was not proposed in the session", async () => {
      const { app } = createTestApp();
      await request(app).post("/review-sessions").send({});
      const created = await request(app).post("/cards").send(VALID_CARD_DATA);

      const response = await request(app)
        .patch(`/cards/${created.body.id}/review`)
        .send({ measuredValue: 12 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: "Card was not proposed in the current review session"
      });
    });

    it("answers 400 when the card was already reviewed in the session", async () => {
      const { app } = createTestApp([ownedCard("card-1")]);
      await request(app).post("/review-sessions").send({});
      await request(app).patch("/cards/card-1/review").send({ measuredValue: 12 });

      const response = await request(app).patch("/cards/card-1/review").send({ measuredValue: 12 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: "Card has already been reviewed in the current review session"
      });
    });

    it("answers 400 when force conformity is not a boolean", async () => {
      const { app } = createTestApp([ownedCard("card-1")]);
      await request(app).post("/review-sessions").send({});

      const response = await request(app)
        .patch("/cards/card-1/review")
        .send({ measuredValue: 12, forceConformity: "yes" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: 'Field "forceConformity" must be a boolean' });
    });

    it("answers 400 when the measured value is not a number", async () => {
      const { app } = createTestApp([ownedCard("card-1")]);
      await request(app).post("/review-sessions").send({});

      const response = await request(app).patch("/cards/card-1/review").send({ measuredValue: "12" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: 'Field "measuredValue" must be a number' });
    });

    it("answers 404 for an unknown card", async () => {
      const { app } = createTestApp();
      await request(app).post("/review-sessions").send({});

      const response = await request(app)
        .patch(`/cards/${UNKNOWN_CARD_ID}/review`)
        .send({ measuredValue: 12 });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: `Card "${UNKNOWN_CARD_ID}" not found` });
    });
  });
});
