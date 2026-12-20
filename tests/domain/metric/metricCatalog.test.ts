import { describe, expect, it } from "vitest";
import { METRIC_CATALOG, findMetric } from "../../../src/domain/metric/metricCatalog";
import { UnknownMetricError } from "../../../src/domain/errors/domainErrors";

describe("Code review domain", () => {
  describe("METRIC_CATALOG", () => {
    it("lists the five metrics in the brief order", () => {
      const codes = METRIC_CATALOG.map(metric => metric.code);

      expect(codes).toEqual([
        "TEST_COVERAGE",
        "CYCLOMATIC_COMPLEXITY",
        "FUNCTION_LENGTH",
        "PARAMETER_COUNT",
        "DUPLICATION_RATE"
      ]);
    });
  });

  describe("findMetric", () => {
    it("returns the catalog entry for a known code", () => {
      const metric = findMetric("TEST_COVERAGE");

      expect(metric.comparison).toBe("AT_LEAST");
      expect(metric.unit).toBe("%");
    });

    it("returns the entry for CYCLOMATIC_COMPLEXITY with an empty unit", () => {
      const metric = findMetric("CYCLOMATIC_COMPLEXITY");

      expect(metric.unit).toBe("");
      expect(metric.comparison).toBe("AT_MOST");
    });

    it("throws UnknownMetricError for a code absent from the catalog", () => {
      expect(() => findMetric("BUS_FACTOR")).toThrow(UnknownMetricError);
    });
  });
});
