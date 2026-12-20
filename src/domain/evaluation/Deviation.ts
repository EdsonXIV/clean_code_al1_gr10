import { Threshold } from "../card/Threshold";
import { Measure } from "./Measure";

export const MINOR_DEVIATION_TOLERANCE = 0.2;
const FLOATING_POINT_MARGIN = 1e-9;

export class Deviation {
  private constructor(private readonly deviationRate: number) {}

  static none(): Deviation {
    return new Deviation(0);
  }

  static between(measure: Measure, threshold: Threshold): Deviation {
    const absoluteGap = Math.abs(measure.value - threshold.value);
    return new Deviation(absoluteGap / threshold.value);
  }

  get rate(): number {
    return this.deviationRate;
  }

  isMinor(): boolean {
    return this.deviationRate <= MINOR_DEVIATION_TOLERANCE + FLOATING_POINT_MARGIN;
  }
}
