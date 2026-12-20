import { ConflictError } from "../domain/errors/ConflictError";
import { NotFoundError } from "../domain/errors/NotFoundError";
import { ValidationError } from "../domain/errors/ValidationError";
import { CalendarDay } from "../domain/time/CalendarDay";

export class CardNotFoundError extends NotFoundError {
  constructor(cardId: string) {
    super(`Card "${cardId}" not found`);
  }
}

export class ReviewSessionAlreadyStartedError extends ConflictError {
  constructor(day: CalendarDay) {
    super(`A review session has already been started for ${day.toIsoString()}`);
  }
}

export class NoReviewSessionStartedError extends ValidationError {
  constructor() {
    super("No review session has been started");
  }
}
