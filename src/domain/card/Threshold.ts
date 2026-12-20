import { InvalidThresholdError } from "../errors/domainErrors";

export class Threshold {
  private constructor(private readonly threshold: number) {}

  static of(value: number): Threshold {
    if (!Number.isFinite(value) || value <= 0) {
      throw new InvalidThresholdError(value);
    }
    return new Threshold(value);
  }

  get value(): number {
    return this.threshold;
  }
}
