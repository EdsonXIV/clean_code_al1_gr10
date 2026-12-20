import { describe, expect, it } from "vitest";
import { ValidationError } from "../../../src/domain/errors/ValidationError";
import {
  CardAlreadyReviewedError,
  CardAlreadyStabilizedError,
  CardNotInReviewSessionError,
  EmptyModulePathError,
  InvalidCalendarDayError,
  InvalidLevelError,
  InvalidMeasureError,
  InvalidThresholdError,
  UnknownMetricError
} from "../../../src/domain/errors/domainErrors";

describe("Code review domain", () => {
  describe("domain errors", () => {
    it("quotes the offending value in InvalidCalendarDayError", () => {
      const error = new InvalidCalendarDayError("2026-02-30");

      expect(error.message).toBe('Invalid date "2026-02-30", expected YYYY-MM-DD');
    });

    it("reports EmptyModulePathError with a fixed message", () => {
      const error = new EmptyModulePathError();

      expect(error.message).toBe("Module must not be empty");
    });

    it("reports InvalidThresholdError with a fixed message", () => {
      const error = new InvalidThresholdError(0);

      expect(error.message).toBe("Threshold must be a number greater than 0");
    });

    it("reports InvalidMeasureError with a fixed message", () => {
      const error = new InvalidMeasureError(-1);

      expect(error.message).toBe("Measured value must be a number greater than or equal to 0");
    });

    it("quotes the offending code in UnknownMetricError", () => {
      const error = new UnknownMetricError("BUS_FACTOR");

      expect(error.message).toBe('Unknown metric "BUS_FACTOR"');
    });

    it("quotes the offending code in InvalidLevelError", () => {
      const error = new InvalidLevelError("LEVEL_42");

      expect(error.message).toBe('Unknown level "LEVEL_42"');
    });

    it("reports CardAlreadyStabilizedError with a fixed message", () => {
      const error = new CardAlreadyStabilizedError();

      expect(error.message).toBe("A stabilized card cannot be reviewed");
    });

    it("reports CardNotInReviewSessionError with a fixed message", () => {
      const error = new CardNotInReviewSessionError();

      expect(error.message).toBe("Card was not proposed in the current review session");
    });

    it("reports CardAlreadyReviewedError with a fixed message", () => {
      const error = new CardAlreadyReviewedError();

      expect(error.message).toBe("Card has already been reviewed in the current review session");
    });

    it("inherits every domain error from ValidationError", () => {
      const errors = [
        new InvalidCalendarDayError("x"),
        new EmptyModulePathError(),
        new InvalidThresholdError(0),
        new InvalidMeasureError(0),
        new UnknownMetricError("x"),
        new InvalidLevelError("x"),
        new CardAlreadyStabilizedError(),
        new CardNotInReviewSessionError(),
        new CardAlreadyReviewedError()
      ];

      for (const error of errors) {
        expect(error).toBeInstanceOf(ValidationError);
      }
    });
  });
});
