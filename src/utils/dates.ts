// The first Monday on or after `isoDate`, and the Tuesday after it, as 'YYYY-MM-DD' strings.
// Monday and Tuesday are working days in OrangeHRM's default work week, so leave for them is
// never refused with "No Working Days Selected" (unless you've added holidays on those dates).
export function firstMondayAndTuesday(isoDate: string): { start: string; end: string } {
  const day = new Date(isoDate); // a 'YYYY-MM-DD' string is read as midnight UTC
  while (day.getUTCDay() !== 1) {
    // getUTCDay(): 0 = Sunday, 1 = Monday ... 6 = Saturday
    day.setUTCDate(day.getUTCDate() + 1); // move one day forward
  }
  const start = day.toISOString().slice(0, 10); // back to 'YYYY-MM-DD'
  day.setUTCDate(day.getUTCDate() + 1); // the next day: Tuesday
  const end = day.toISOString().slice(0, 10);
  return { start, end };
}
