import { ReviewSession } from "../session/ReviewSession";
import { CalendarDay } from "../time/CalendarDay";
import { UserId } from "../user/UserId";

export interface ReviewSessionRepository {
  save(session: ReviewSession): Promise<void>;
  findByOwnerAndDay(ownerId: UserId, day: CalendarDay): Promise<ReviewSession | undefined>;
  findLatestStartedByOwner(ownerId: UserId): Promise<ReviewSession | undefined>;
}
