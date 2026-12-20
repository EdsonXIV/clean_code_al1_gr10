import { ReviewReminderNotifier } from "../../domain/ports/ReviewReminderNotifier";
import { UserId } from "../../domain/user/UserId";

export class SilentReviewReminderNotifier implements ReviewReminderNotifier {
  async scheduleDailyReminder(userId: UserId, timeOfDay: string): Promise<void> {}
}
