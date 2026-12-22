import { LUNCH_START_DATE, isLunchWeekday, lunchCalendar, lunchCalendarOffsets, lunchDateLabel, lunchScheduleLabel, lunchWeekdays } from "../data/lunch-schedule";

export function LunchDateSelection({ meals, today, dates, onChange }: {
  meals: number; today: string; dates: string[]; onChange: (dates: string[]) => void;
}) {
  const calendar = lunchCalendar(today);
  const offsets = lunchCalendarOffsets(today);
  const beforeLaunch = today < LUNCH_START_DATE;
  const weekly = meals === 5 || meals === 10;
  const help = meals === 3 ? `Choose any 3 weekdays ${beforeLaunch ? "from the weeks below" : offsets.length === 1 ? "from next week" : "from this week or next week"}.`
    : meals === 5 ? "Choose a week for Monday–Friday pickups. Only full, upcoming weeks are available."
    : meals === 10 ? "Choose the first week. Your plan includes all five weekdays that week and the next."
    : meals === 20 ? "Choose your start date. Your 20 meals run on consecutive weekdays, skipping weekends."
    : "Choose one weekday for pickup.";
  function select(date: string, weekStart: string) {
    if (meals === 3) onChange(dates.includes(date) ? dates.filter(value => value !== date) : [...dates, date].sort());
    else onChange(lunchWeekdays(weekly ? weekStart : date, meals));
  }
  return <section className="lunch-date-selection" aria-labelledby="lunch-dates-title">
    <h4 id="lunch-dates-title">{meals === 3 ? "Choose your 3 pickup days" : weekly ? "Choose your starting week" : meals === 20 ? "Choose your start date" : "Choose your pickup date"}</h4>
    <p id="lunch-dates-help">{help} Plans start January 4, 2027. All dates are Pacific time.</p>
    {offsets.map(offset => <div className="lunch-calendar-week" key={offset} role="group" aria-label={beforeLaunch ? offset ? "Following week" : "Launch week" : offset ? "Next week" : "This week"}>
      <p><strong>{beforeLaunch ? offset ? "Following week" : "Launch week" : offset ? "Next week" : "This week"}</strong><span>{lunchDateLabel(calendar[offset])} – {lunchDateLabel(calendar[offset + 6])}</span></p>
      <div className="lunch-calendar-grid">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => <span key={day} aria-hidden="true">{day}</span>)}
        {calendar.slice(offset, offset + 7).map(date => {
          const selected = dates.includes(date);
          const disabled = !isLunchWeekday(date) || date < today || (weekly && calendar[offset] < today)
            || (meals === 3 && dates.length === 3 && !selected);
          return <button key={date} type="button" disabled={disabled} aria-pressed={selected} aria-label={`${lunchDateLabel(date)}${date === today ? ", today" : ""}`} aria-describedby="lunch-dates-help" aria-current={date === today ? "date" : undefined} onClick={() => select(date, calendar[offset])}>{Number(date.slice(-2))}</button>;
        })}
      </div>
    </div>)}
    <p className="lunch-selected-dates" role="status">{dates.length ? `${meals === 3 ? `${dates.length} of 3 days selected: ` : "Pickup dates: "}${lunchScheduleLabel(dates)}` : "Select your dates to continue."}</p>
    {meals === 20 && dates.length > 0 && <p>20 weekday meals through {lunchDateLabel(dates[dates.length - 1])}. Saturdays and Sundays are excluded.</p>}
  </section>;
}
