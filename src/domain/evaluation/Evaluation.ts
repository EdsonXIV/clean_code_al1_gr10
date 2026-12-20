import { Threshold } from "../card/Threshold";
import { Comparison, isConform } from "../metric/Comparison";
import { Conformity } from "./Conformity";
import { Deviation } from "./Deviation";
import { Measure } from "./Measure";

export class Evaluation {
  private constructor(
    private readonly measured: Measure,
    private readonly thresholdValue: Threshold,
    private readonly comparisonSense: Comparison,
    private readonly deviationValue: Deviation,
    private readonly conformityStatus: Conformity
  ) {}

  static of(measure: Measure, threshold: Threshold, comparison: Comparison): Evaluation {
    if (isConform(comparison, measure.value, threshold.value)) {
      return new Evaluation(measure, threshold, comparison, Deviation.none(), "CONFORM");
    }
    const deviation = Deviation.between(measure, threshold);
    const conformity: Conformity = deviation.isMinor() ? "MINOR_DEVIATION" : "MAJOR_DEVIATION";
    return new Evaluation(measure, threshold, comparison, deviation, conformity);
  }

  get measure(): Measure {
    return this.measured;
  }

  get threshold(): Threshold {
    return this.thresholdValue;
  }

  get comparison(): Comparison {
    return this.comparisonSense;
  }

  get deviation(): Deviation {
    return this.deviationValue;
  }

  get conformity(): Conformity {
    return this.conformityStatus;
  }

  isConform(): boolean {
    return this.conformityStatus === "CONFORM";
  }
}
