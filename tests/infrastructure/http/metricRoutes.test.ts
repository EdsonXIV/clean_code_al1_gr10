import request from "supertest";
import { describe, expect, it } from "vitest";
import { createTestApp } from "../../support/createTestApp";

describe("metricRoutes", () => {
  describe("GET /metrics", () => {
    it("answers 200 with the metrics in catalog order", async () => {
      const { app } = createTestApp();

      const response = await request(app).get("/metrics");

      expect(response.status).toBe(200);
      expect(response.body.map((metric: { code: string }) => metric.code)).toEqual([
        "TEST_COVERAGE",
        "CYCLOMATIC_COMPLEXITY",
        "FUNCTION_LENGTH",
        "PARAMETER_COUNT",
        "DUPLICATION_RATE"
      ]);
    });

    it("answers each metric with the Metric schema", async () => {
      const { app } = createTestApp();

      const response = await request(app).get("/metrics");

      expect(response.body[0]).toEqual({
        code: "TEST_COVERAGE",
        label: "Couverture de test",
        unit: "%",
        comparison: "AT_LEAST"
      });
    });
  });
});
