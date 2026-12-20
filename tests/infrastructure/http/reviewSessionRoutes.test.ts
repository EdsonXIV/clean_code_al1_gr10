import request from "supertest";
import { describe, expect, it } from "vitest";
import { CalendarDay } from "../../../src/domain/time/CalendarDay";
import { DEFAULT_USER_ID } from "../../../src/infrastructure/user/FixedCurrentUser";
import { aCard } from "../../support/cardBuilder";
import { createTestApp } from "../../support/createTestApp";

const dueCard = aCard().withId("card-1").withOwner(DEFAULT_USER_ID).withTags(["back"]).build();
const notYetDueCard = aCard()
  .withId("card-2")
  .withOwner(DEFAULT_USER_ID)
  .withLevel("LEVEL_3")
  .lastReviewedOn(CalendarDay.fromIsoString("2026-12-19"))
  .build();

describe("reviewSessionRoutes", () => {
  describe("POST /review-sessions", () => {
    it("answers 201 with the requested date and the due cards", async () => {
      const { app } = createTestApp([dueCard, notYetDueCard]);

      const response = await request(app).post("/review-sessions").send({ date: "2026-12-20" });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        date: "2026-12-20",
        cards: [
          {
            id: "card-1",
            module: "src/example.ts",
            metric: "CYCLOMATIC_COMPLEXITY",
            threshold: 10,
            tags: ["back"],
            level: "LEVEL_1",
            lastReviewDate: null
          }
        ]
      });
    });

    it("uses the day of the clock when the body has no date", async () => {
      const { app, clock } = createTestApp();
      clock.moveTo(CalendarDay.fromIsoString("2027-01-05"));

      const response = await request(app).post("/review-sessions").send({});

      expect(response.status).toBe(201);
      expect(response.body.date).toBe("2027-01-05");
    });

    it("uses the day of the clock when there is no body at all", async () => {
      const { app } = createTestApp();

      const response = await request(app).post("/review-sessions");

      expect(response.status).toBe(201);
      expect(response.body.date).toBe("2026-12-20");
    });

    it("answers 201 with no cards when nothing is due", async () => {
      const { app } = createTestApp([notYetDueCard]);

      const response = await request(app).post("/review-sessions").send({});

      expect(response.status).toBe(201);
      expect(response.body.cards).toEqual([]);
    });

    it("answers 400 for a date that does not exist", async () => {
      const { app } = createTestApp();

      const response = await request(app).post("/review-sessions").send({ date: "2026-02-30" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: 'Invalid date "2026-02-30", expected YYYY-MM-DD' });
    });

    it("answers 400 for a badly formatted date", async () => {
      const { app } = createTestApp();

      const response = await request(app).post("/review-sessions").send({ date: "20/12/2026" });

      expect(response.status).toBe(400);
    });

    it("answers 400 for a date that is not a text", async () => {
      const { app } = createTestApp();

      const response = await request(app).post("/review-sessions").send({ date: 20261220 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message: 'Field "date" must be a string' });
    });

    it("answers 409 for a second session on the same date", async () => {
      const { app } = createTestApp();
      await request(app).post("/review-sessions").send({ date: "2026-12-20" });

      const response = await request(app).post("/review-sessions").send({ date: "2026-12-20" });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        message: "A review session has already been started for 2026-12-20"
      });
    });
  });
});
