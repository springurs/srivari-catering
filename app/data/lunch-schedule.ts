export const LUNCH_START_DATE = "2027-01-04";
export const pacificToday = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
const dateObject = (date: string) => new Date(`${date}T12:00:00Z`);
export function addLunchDays(date: string, days: number) {
  const value = dateObject(date);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}
export const isLunchWeekday = (date: string) => ![0, 6].includes(dateObject(date).getUTCDay());
export function lunchCalendar(today = pacificToday()) {
  if (today < LUNCH_START_DATE) today = LUNCH_START_DATE;
  const monday = addLunchDays(today, -((dateObject(today).getUTCDay() + 6) % 7));
  return Array.from({ length: 14 }, (_, index) => addLunchDays(monday, index));
}
export function lunchCalendarOffsets(today = pacificToday()) {
  if (today < LUNCH_START_DATE) return [0, 7];
  const remaining = lunchCalendar(today).slice(0, 7).filter(date => date >= today && isLunchWeekday(date));
  return remaining.length >= 3 ? [0, 7] : [7];
}
export function lunchWeekdays(start: string, count: number) {
  const dates: string[] = [];
  for (let date = start; dates.length < count; date = addLunchDays(date, 1)) {
    if (isLunchWeekday(date)) dates.push(date);
  }
  return dates;
}
export function lunchDatesValid(input: unknown, meals: number, today?: string): input is string[] {
  if (!Array.isArray(input) || input.length !== meals || ![1, 3, 5, 10, 20].includes(meals)) return false;
  if (!input.every((date, index) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && Number.isFinite(dateObject(date).getTime()) && dateObject(date).toISOString().slice(0, 10) === date
    && date >= LUNCH_START_DATE && isLunchWeekday(date) && (!index || date > input[index - 1]))) return false;
  if ((meals === 5 || meals === 10) && dateObject(input[0]).getUTCDay() !== 1) return false;
  if ((meals === 5 || meals === 10 || meals === 20) && JSON.stringify(input) !== JSON.stringify(lunchWeekdays(input[0], meals))) return false;
  if (today) {
    const allDays = lunchCalendar(today);
    const calendar = lunchCalendarOffsets(today).flatMap(offset => allDays.slice(offset, offset + 7));
    const selections = meals === 3 ? input : [input[0]];
    if (selections.some(date => date < today || !calendar.includes(date))) return false;
  }
  return true;
}
export const lunchDateLabel = (date: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(dateObject(date));
export const lunchScheduleLabel = (dates: string[]) => dates.length <= 3
  ? dates.map(lunchDateLabel).join(", ")
  : `${lunchDateLabel(dates[0])} – ${lunchDateLabel(dates[dates.length - 1])} · weekdays only`;
