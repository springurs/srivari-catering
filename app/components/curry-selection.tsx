import { curryOptions, type CurryChoices } from "../data/curry-plans";
import { addLunchDays, lunchDateLabel } from "../data/lunch-schedule";

export function CurrySelection({ dates, choices, onChange, busy }: {
  dates: string[];
  choices: CurryChoices;
  onChange: (choices: CurryChoices) => void;
  busy: boolean;
}) {
  const weeks = new Map<string, string[]>();
  for (const date of dates) {
    const monday = addLunchDays(date, 1 - new Date(date).getUTCDay());
    weeks.set(monday, [...(weeks.get(monday) ?? []), date]);
  }
  return <fieldset className="subscription-panel curry-selection" disabled={busy}>
    <legend>Choose your curries</legend>
    <p>Choose any three from the available daily selections. Each curry comes in a 16 oz container.</p>
    {!dates.length && <p>Select your pickup dates above to get started.</p>}
    {Array.from(weeks, ([monday, days]) => <section key={monday}>
      <h3>Week of {lunchDateLabel(monday)}</h3>
      {days.map(date => {
        const picks = choices[date] ?? [];
        return <div key={date} role="group" aria-label={lunchDateLabel(date)} className="curry-day">
          <h4>{lunchDateLabel(date)} <span aria-live="polite">{picks.length} of 3 selected</span></h4>
          <div className="subscription-extras">
            {curryOptions.map(option => {
              const checked = picks.includes(option);
              return <label key={option}>
                <input type="checkbox" checked={checked} disabled={!checked && picks.length === 3}
                  onChange={() => onChange({ ...choices, [date]: checked ? picks.filter(pick => pick !== option) : [...picks, option] })} />
                {option}
              </label>;
            })}
          </div>
          {days.length > 1 && picks.length === 3 && <button type="button" onClick={() =>
            onChange({ ...choices, ...Object.fromEntries(days.map(day => [day, picks])) })
          }>Use these three for all pickups this week</button>}
        </div>;
      })}
    </section>)}
  </fieldset>;
}
