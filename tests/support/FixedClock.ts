import { Clock } from "../../src/domain/ports/Clock";
import { CalendarDay } from "../../src/domain/time/CalendarDay";

export class FixedClock implements Clock {
  private currentDay: CalendarDay;

  constructor(today: CalendarDay) {
    this.currentDay = today;
  }

  today(): CalendarDay {
    return this.currentDay;
  }

  moveTo(day: CalendarDay): void {
    this.currentDay = day;
  }
}
