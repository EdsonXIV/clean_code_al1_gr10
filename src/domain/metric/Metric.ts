import { Comparison } from "./Comparison";

export interface Metric {
  readonly code: string;
  readonly label: string;
  readonly unit: string;
  readonly comparison: Comparison;
}
