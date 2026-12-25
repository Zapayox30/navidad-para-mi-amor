export type CalendarDuration = {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export function calendarDuration(start: Date, now: Date): CalendarDuration | null;
