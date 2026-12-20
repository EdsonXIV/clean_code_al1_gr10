import { CalendarDay } from "../time/CalendarDay";

export interface Clock {
  today(): CalendarDay;
}
