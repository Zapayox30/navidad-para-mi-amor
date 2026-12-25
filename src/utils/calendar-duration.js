function addCalendarMonths(date, months) {
  const targetMonthStart = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(targetMonthStart.getFullYear(), targetMonthStart.getMonth() + 1, 0).getDate();
  return new Date(
    targetMonthStart.getFullYear(),
    targetMonthStart.getMonth(),
    Math.min(date.getDate(), lastDay),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
  );
}

export function calendarDuration(start, now) {
  if (start.getTime() > now.getTime()) return null;

  let years = now.getFullYear() - start.getFullYear();
  if (addCalendarMonths(start, years * 12).getTime() > now.getTime()) years -= 1;

  let months = 0;
  while (months < 11 && addCalendarMonths(start, (years * 12) + months + 1).getTime() <= now.getTime()) {
    months += 1;
  }

  let cursor = addCalendarMonths(start, (years * 12) + months);
  let days = 0;
  while (days < 31) {
    const nextDay = new Date(
      cursor.getFullYear(),
      cursor.getMonth(),
      cursor.getDate() + 1,
      cursor.getHours(),
      cursor.getMinutes(),
      cursor.getSeconds(),
    );
    if (nextDay.getTime() > now.getTime()) break;
    cursor = nextDay;
    days += 1;
  }

  let remaining = now.getTime() - cursor.getTime();
  const hours = Math.floor(remaining / 3_600_000);
  remaining %= 3_600_000;
  const minutes = Math.floor(remaining / 60_000);
  const seconds = Math.floor((remaining % 60_000) / 1_000);

  return { years, months, days, hours, minutes, seconds };
}
