import { UserId } from "../user/UserId";

export interface ReviewReminderNotifier {
  scheduleDailyReminder(userId: UserId, timeOfDay: string): Promise<void>;
}
