import { Clock } from "../../domain/ports/Clock";
import { CalendarDay } from "../../domain/time/CalendarDay";

const MONTH_INDEX_OFFSET = 1;

export class SystemClock implements Clock {
  today(): CalendarDay {
    const now = new Date();
    return CalendarDay.of(now.getFullYear(), now.getMonth() + MONTH_INDEX_OFFSET, now.getDate());
  }
}
