import { Metric } from "../domain/metric/Metric";
import { METRIC_CATALOG } from "../domain/metric/metricCatalog";

export class ListMetrics {
  execute(): readonly Metric[] {
    return METRIC_CATALOG;
  }
}
