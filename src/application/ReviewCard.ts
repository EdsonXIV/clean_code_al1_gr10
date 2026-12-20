import { Card } from "../domain/card/Card";
import { CardId } from "../domain/card/CardId";
import { Measure } from "../domain/evaluation/Measure";
import { ReviewResult } from "../domain/evaluation/ReviewResult";
import { CardRepository } from "../domain/ports/CardRepository";
import { CurrentUser } from "../domain/ports/CurrentUser";
import { ReviewSessionRepository } from "../domain/ports/ReviewSessionRepository";
import { ReviewSession } from "../domain/session/ReviewSession";
import { UserId } from "../domain/user/UserId";
import { NoReviewSessionStartedError } from "./applicationErrors";
import { findOwnedCard } from "./findOwnedCard";

export interface ReviewCardCommand {
  readonly cardId: CardId;
  readonly measuredValue: number;
  readonly forceConformity: boolean;
}

export interface CardReviewOutcome extends ReviewResult {
  readonly card: Card;
}

export class ReviewCard {
  constructor(
    private readonly cards: CardRepository,
    private readonly sessions: ReviewSessionRepository,
    private readonly currentUser: CurrentUser
  ) {}

  async execute(command: ReviewCardCommand): Promise<CardReviewOutcome> {
    const ownerId = this.currentUser.id();
    const card = await findOwnedCard(this.cards, command.cardId, ownerId);
    const measure = Measure.of(command.measuredValue);
    const session = await this.findLatestSession(ownerId);
    session.registerReviewOf(card.id);
    const reviewResult = card.review({
      measure,
      forceConformity: command.forceConformity,
      reviewDay: session.day
    });
    await this.cards.save(card);
    await this.sessions.save(session);
    return { ...reviewResult, card };
  }

  private async findLatestSession(ownerId: UserId): Promise<ReviewSession> {
    const session = await this.sessions.findLatestStartedByOwner(ownerId);
    if (session === undefined) {
      throw new NoReviewSessionStartedError();
    }
    return session;
  }
}
