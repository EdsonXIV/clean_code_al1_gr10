import { ReviewSessionRepository } from "../../domain/ports/ReviewSessionRepository";
import { ReviewSession } from "../../domain/session/ReviewSession";
import { CalendarDay } from "../../domain/time/CalendarDay";
import { UserId } from "../../domain/user/UserId";

const KEY_SEPARATOR = "|";

export class InMemoryReviewSessionRepository implements ReviewSessionRepository {
  private readonly sessionsByKey = new Map<string, ReviewSession>();

  async save(session: ReviewSession): Promise<void> {
    this.sessionsByKey.set(sessionKey(session.ownerId, session.day), session);
  }

  async findByOwnerAndDay(ownerId: UserId, day: CalendarDay): Promise<ReviewSession | undefined> {
    return this.sessionsByKey.get(sessionKey(ownerId, day));
  }

  async findLatestStartedByOwner(ownerId: UserId): Promise<ReviewSession | undefined> {
    const ownerSessions = [...this.sessionsByKey.values()].filter(
      (session) => session.ownerId === ownerId
    );
    return ownerSessions.pop();
  }
}

function sessionKey(ownerId: UserId, day: CalendarDay): string {
  return `${ownerId}${KEY_SEPARATOR}${day.toIsoString()}`;
}
