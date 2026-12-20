import { ValidationError } from "./ValidationError";

export class InvalidCalendarDayError extends ValidationError {
  constructor(value: string) {
    super(`Invalid date "${value}", expected YYYY-MM-DD`);
  }
}

export class EmptyModulePathError extends ValidationError {
  constructor() {
    super("Module must not be empty");
  }
}

export class InvalidThresholdError extends ValidationError {
  constructor(value: number) {
    super("Threshold must be a number greater than 0");
  }
}

export class InvalidMeasureError extends ValidationError {
  constructor(value: number) {
    super("Measured value must be a number greater than or equal to 0");
  }
}

export class UnknownMetricError extends ValidationError {
  constructor(code: string) {
    super(`Unknown metric "${code}"`);
  }
}

export class InvalidLevelError extends ValidationError {
  constructor(code: string) {
    super(`Unknown level "${code}"`);
  }
}

export class CardAlreadyStabilizedError extends ValidationError {
  constructor() {
    super("A stabilized card cannot be reviewed");
  }
}

export class CardNotInReviewSessionError extends ValidationError {
  constructor() {
    super("Card was not proposed in the current review session");
  }
}

export class CardAlreadyReviewedError extends ValidationError {
  constructor() {
    super("Card has already been reviewed in the current review session");
  }
}
