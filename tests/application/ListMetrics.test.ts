import { describe, expect, it } from "vitest";
import { ListMetrics } from "../../src/application/ListMetrics";
import { METRIC_CATALOG } from "../../src/domain/metric/metricCatalog";

describe("ListMetrics", () => {
  it("returns the metric catalog in its order", () => {
    const listMetrics = new ListMetrics();

    const metrics = listMetrics.execute();

    expect(metrics).toEqual(METRIC_CATALOG);
  });
});
