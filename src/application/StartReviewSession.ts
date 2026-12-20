import { Card } from "../domain/card/Card";
import { CardRepository } from "../domain/ports/CardRepository";
import { Clock } from "../domain/ports/Clock";
import { CurrentUser } from "../domain/ports/CurrentUser";
import { ReviewSessionRepository } from "../domain/ports/ReviewSessionRepository";
import { ReviewSession } from "../domain/session/ReviewSession";
import { CalendarDay } from "../domain/time/CalendarDay";
import { UserId } from "../domain/user/UserId";
import { ReviewSessionAlreadyStartedError } from "./applicationErrors";

export interface StartedReviewSession {
  readonly day: CalendarDay;
  readonly cards: readonly Card[];
}

export class StartReviewSession {
  constructor(
    private readonly cards: CardRepository,
    private readonly sessions: ReviewSessionRepository,
    private readonly currentUser: CurrentUser,
    private readonly clock: Clock
  ) {}

  async execute(requestedDay?: CalendarDay): Promise<StartedReviewSession> {
    const day = requestedDay ?? this.clock.today();
    const ownerId = this.currentUser.id();
    await this.ensureNoSessionStartedOn(ownerId, day);
    const dueCards = await this.findCardsDueOn(ownerId, day);
    const session = ReviewSession.start({
      ownerId,
      day,
      proposedCardIds: dueCards.map((card) => card.id)
    });
    await this.sessions.save(session);
    return { day, cards: dueCards };
  }

  private async ensureNoSessionStartedOn(ownerId: UserId, day: CalendarDay): Promise<void> {
    const existingSession = await this.sessions.findByOwnerAndDay(ownerId, day);
    if (existingSession !== undefined) {
      throw new ReviewSessionAlreadyStartedError(day);
    }
  }

  private async findCardsDueOn(ownerId: UserId, day: CalendarDay): Promise<Card[]> {
    const ownerCards = await this.cards.findAllByOwner(ownerId);
    return ownerCards.filter((card) => card.isDueOn(day));
  }
}
