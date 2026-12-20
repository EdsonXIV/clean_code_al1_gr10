import { describe, expect, it } from "vitest";
import {
  CardNotFoundError,
  NoReviewSessionStartedError,
  ReviewSessionAlreadyStartedError
} from "../../src/application/applicationErrors";
import { ConflictError } from "../../src/domain/errors/ConflictError";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { ValidationError } from "../../src/domain/errors/ValidationError";
import { CalendarDay } from "../../src/domain/time/CalendarDay";

describe("application errors", () => {
  it("reports a missing card as not found, quoting its id", () => {
    const error = new CardNotFoundError("card-1");

    expect(error).toBeInstanceOf(NotFoundError);
    expect(error.message).toBe('Card "card-1" not found');
  });

  it("reports an already started session as a conflict, naming its day", () => {
    const error = new ReviewSessionAlreadyStartedError(CalendarDay.fromIsoString("2026-12-20"));

    expect(error).toBeInstanceOf(ConflictError);
    expect(error.message).toBe("A review session has already been started for 2026-12-20");
  });

  it("reports a review without session as a validation error", () => {
    const error = new NoReviewSessionStartedError();

    expect(error).toBeInstanceOf(ValidationError);
    expect(error.message).toBe("No review session has been started");
  });
});
