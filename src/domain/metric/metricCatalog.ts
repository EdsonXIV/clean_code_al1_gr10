import { UnknownMetricError } from "../errors/domainErrors";
import { Metric } from "./Metric";

export const METRIC_CATALOG: readonly Metric[] = [
  { code: "TEST_COVERAGE", label: "Couverture de test", unit: "%", comparison: "AT_LEAST" },
  { code: "CYCLOMATIC_COMPLEXITY", label: "Complexité cyclomatique maximale", unit: "", comparison: "AT_MOST" },
  { code: "FUNCTION_LENGTH", label: "Longueur maximale d'une fonction", unit: "lignes", comparison: "AT_MOST" },
  { code: "PARAMETER_COUNT", label: "Nombre maximal de paramètres d'une fonction", unit: "", comparison: "AT_MOST" },
  { code: "DUPLICATION_RATE", label: "Taux de duplication", unit: "%", comparison: "AT_MOST" }
];

export function findMetric(code: string): Metric {
  const metric = METRIC_CATALOG.find(candidate => candidate.code === code);
  if (metric === undefined) {
    throw new UnknownMetricError(code);
  }
  return metric;
}
