export type Comparison = "AT_LEAST" | "AT_MOST";

type ConformityRule = (measuredValue: number, threshold: number) => boolean;

const CONFORMITY_RULES: Record<Comparison, ConformityRule> = {
  AT_LEAST: (measuredValue, threshold) => measuredValue >= threshold,
  AT_MOST: (measuredValue, threshold) => measuredValue <= threshold
};

export function isConform(
  comparison: Comparison,
  measuredValue: number,
  threshold: number
): boolean {
  return CONFORMITY_RULES[comparison](measuredValue, threshold);
}
