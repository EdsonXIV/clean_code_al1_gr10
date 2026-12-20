import request from "supertest";
import { describe, expect, it } from "vitest";
import { createTestApp } from "../../support/createTestApp";

const ANY_ORIGIN = "http://examiner-front.example";

describe("createApp", () => {
  it("allows every origin on regular requests", async () => {
    const { app } = createTestApp();

    const response = await request(app).get("/metrics").set("Origin", ANY_ORIGIN);

    expect(response.headers["access-control-allow-origin"]).toBe("*");
  });

  it("answers CORS preflight requests for every origin", async () => {
    const { app } = createTestApp();

    const response = await request(app)
      .options("/cards/card-1/review")
      .set("Origin", ANY_ORIGIN)
      .set("Access-Control-Request-Method", "PATCH");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe("*");
    expect(response.headers["access-control-allow-methods"]).toContain("PATCH");
  });

  it("allows CORS on error responses too", async () => {
    const { app } = createTestApp();

    const response = await request(app).post("/cards").set("Origin", ANY_ORIGIN).send({});

    expect(response.status).toBe(400);
    expect(response.headers["access-control-allow-origin"]).toBe("*");
  });

  it("answers JSON on every endpoint", async () => {
    const { app } = createTestApp();

    const response = await request(app).get("/cards");

    expect(response.headers["content-type"]).toContain("application/json");
  });

  it("runs a complete review scenario across days", async () => {
    const { app } = createTestApp();
    const created = await request(app).post("/cards").send({
      module: "src/order/OrderService.ts",
      metric: "TEST_COVERAGE",
      threshold: 80,
      tags: ["back"]
    });
    const cardId = created.body.id;

    const firstSession = await request(app).post("/review-sessions").send({ date: "2026-12-20" });
    const evaluation = await request(app).post(`/cards/${cardId}/evaluation`).send({ measuredValue: 85 });
    const review = await request(app).patch(`/cards/${cardId}/review`).send({ measuredValue: 85 });
    const tooEarlySession = await request(app).post("/review-sessions").send({ date: "2026-12-21" });
    const dueSession = await request(app).post("/review-sessions").send({ date: "2026-12-22" });

    expect(firstSession.body.cards.map((card: { id: string }) => card.id)).toEqual([cardId]);
    expect(evaluation.body.conformity).toBe("CONFORM");
    expect(review.body.previousLevel).toBe("LEVEL_1");
    expect(review.body.card.level).toBe("LEVEL_2");
    expect(review.body.card.lastReviewDate).toBe("2026-12-20");
    expect(tooEarlySession.body.cards).toEqual([]);
    expect(dueSession.body.cards.map((card: { id: string }) => card.id)).toEqual([cardId]);
  });
});
