import { InvalidMeasureError } from "../errors/domainErrors";

export class Measure {
  private constructor(private readonly measured: number) {}

  static of(value: number): Measure {
    if (!Number.isFinite(value) || value < 0) {
      throw new InvalidMeasureError(value);
    }
    return new Measure(value);
  }

  get value(): number {
    return this.measured;
  }
}
