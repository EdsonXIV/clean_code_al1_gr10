import { InvalidCalendarDayError } from "../errors/domainErrors";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MILLIS_PER_DAY = 24 * 60 * 60 * 1000;
const YEAR_DIGITS = 4;
const MONTH_DAY_DIGITS = 2;
const ISO_YEAR_START = 0;
const ISO_MONTH_START = 5;
const ISO_DAY_START = 8;

export class CalendarDay {
  private constructor(private readonly epochDay: number) {}

  static fromIsoString(isoDate: string): CalendarDay {
    if (!ISO_DATE_PATTERN.test(isoDate)) {
      throw new InvalidCalendarDayError(isoDate);
    }
    const year = Number(isoDate.slice(ISO_YEAR_START, ISO_YEAR_START + YEAR_DIGITS));
    const month = Number(isoDate.slice(ISO_MONTH_START, ISO_MONTH_START + MONTH_DAY_DIGITS));
    const day = Number(isoDate.slice(ISO_DAY_START, ISO_DAY_START + MONTH_DAY_DIGITS));
    return CalendarDay.of(year, month, day);
  }

  static of(year: number, month: number, day: number): CalendarDay {
    const timestamp = Date.UTC(year, month - 1, day);
    const date = new Date(timestamp);
    const sameYear = date.getUTCFullYear() === year;
    const sameMonth = date.getUTCMonth() === month - 1;
    const sameDay = date.getUTCDate() === day;
    if (!sameYear || !sameMonth || !sameDay) {
      throw new InvalidCalendarDayError(formatIsoDate(year, month, day));
    }
    return new CalendarDay(timestamp / MILLIS_PER_DAY);
  }

  toIsoString(): string {
    const date = new Date(this.epochDay * MILLIS_PER_DAY);
    return formatIsoDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
  }

  plusDays(days: number): CalendarDay {
    return new CalendarDay(this.epochDay + days);
  }

  minusDays(days: number): CalendarDay {
    return new CalendarDay(this.epochDay - days);
  }

  isOnOrAfter(other: CalendarDay): boolean {
    return this.epochDay >= other.epochDay;
  }

  equals(other: CalendarDay): boolean {
    return this.epochDay === other.epochDay;
  }
}

function formatIsoDate(year: number, month: number, day: number): string {
  const yearText = String(year).padStart(YEAR_DIGITS, "0");
  const monthText = String(month).padStart(MONTH_DAY_DIGITS, "0");
  const dayText = String(day).padStart(MONTH_DAY_DIGITS, "0");
  return `${yearText}-${monthText}-${dayText}`;
}
