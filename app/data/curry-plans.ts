const weeklyPrice = 10999;
export const curryPlans = [
  { meals: 1, name: "Daily Curry Pack", priceCents: 2499, detail: "Try it anytime" },
  { meals: 3, name: "3-Day Curry Plan", priceCents: 6999, detail: "Choose any 3 weekdays" },
  { meals: 5, name: "5-Day Curry Plan", priceCents: weeklyPrice, detail: "Monday–Friday · Best value" },
  { meals: 10, name: "2-Week Curry Plan", priceCents: weeklyPrice * 2, detail: "Two consecutive Monday–Friday weeks" },
];
export const curryId = (days: number) => `curry-${days}`;

export const curryOptions = [
  "Sambar", "Pappu / Kootu", "Pulusu / Kozhambu", "Kura / Vegetable Curry",
  "Vepudu / Poriyal", "Majjiga Pulusu / Mor Kuzhambu", "Rasam",
];

export type CurryChoices = Record<string, string[]>;

export function validCurryChoices(value: unknown, dates: string[]): value is CurryChoices {
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).length !== dates.length) return false;
  return dates.every(date => {
    const picks = (value as CurryChoices)[date];
    return Array.isArray(picks) && picks.length === 3 && new Set(picks).size === 3
      && picks.every(pick => curryOptions.includes(pick));
  });
}
