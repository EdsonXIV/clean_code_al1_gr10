import { CardId } from "../card/CardId";
import { CardAlreadyReviewedError, CardNotInReviewSessionError } from "../errors/domainErrors";
import { CalendarDay } from "../time/CalendarDay";
import { UserId } from "../user/UserId";

export interface ReviewSessionProperties {
  readonly ownerId: UserId;
  readonly day: CalendarDay;
  readonly proposedCardIds: readonly CardId[];
  readonly reviewedCardIds: readonly CardId[];
}

export class ReviewSession {
  private readonly sessionOwnerId: UserId;
  private readonly sessionDay: CalendarDay;
  private readonly sessionProposedCardIds: readonly CardId[];
  private readonly sessionReviewedCardIds: CardId[];

  private constructor(properties: ReviewSessionProperties) {
    this.sessionOwnerId = properties.ownerId;
    this.sessionDay = properties.day;
    this.sessionProposedCardIds = properties.proposedCardIds;
    this.sessionReviewedCardIds = [...properties.reviewedCardIds];
  }

  static start(properties: Omit<ReviewSessionProperties, "reviewedCardIds">): ReviewSession {
    return new ReviewSession({ ...properties, reviewedCardIds: [] });
  }

  static restore(properties: ReviewSessionProperties): ReviewSession {
    return new ReviewSession(properties);
  }

  get ownerId(): UserId {
    return this.sessionOwnerId;
  }

  get day(): CalendarDay {
    return this.sessionDay;
  }

  get proposedCardIds(): readonly CardId[] {
    return this.sessionProposedCardIds;
  }

  get reviewedCardIds(): readonly CardId[] {
    return this.sessionReviewedCardIds;
  }

  registerReviewOf(cardId: CardId): void {
    if (!this.sessionProposedCardIds.includes(cardId)) {
      throw new CardNotInReviewSessionError();
    }
    if (this.sessionReviewedCardIds.includes(cardId)) {
      throw new CardAlreadyReviewedError();
    }
    this.sessionReviewedCardIds.push(cardId);
  }
}
