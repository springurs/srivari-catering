// Customer-facing details from the supplied Srivari lunch subscription menu.
export const dailyLunch = {
  priceCents: 1299,
  inclusions: ["Steamed rice – 8 oz", "Fresh phulkas – 2 pieces", "Pappu or sambar – 6 oz", "Seasonal vegetable curry – 4 oz", "Poriyal or vepudu – 4 oz", "Yogurt – 2 oz", "Pickle or chutney"],
  rotation: [
    { day: "Monday", short: "MON", name: "Andhra Inti Bhojanam", dishes: "Tomato pappu, potato vepudu, beans curry", image: "/images/lunch-menu-monday.webp", imageAlt: "Tomato pappu illustration" },
    { day: "Tuesday", short: "TUE", name: "Tamil Veetu Samayal", dishes: "Murungakkai sambar, cabbage poriyal, chow chow kootu", image: "/images/lunch-menu-tuesday.webp", imageAlt: "Murungakkai sambar illustration" },
    { day: "Wednesday", short: "WED", name: "Telugu Vantalu", dishes: "Palakura pappu, gutti vankaya, dondakaya fry", image: "/images/lunch-menu-wednesday.webp", imageAlt: "Palakura pappu illustration" },
    { day: "Thursday", short: "THU", name: "Traditional Tamil Kitchen", dishes: "Mor kuzhambu, paruppu, vazhakkai roast", image: "/images/lunch-menu-thursday.webp", imageAlt: "Mor kuzhambu illustration" },
    { day: "Friday", short: "FRI", name: "Southern Heritage", dishes: "Vegetable pulao, vegetable kurma, dal, potato roast", image: "/images/lunch-menu-friday.webp", imageAlt: "Vegetable pulao illustration" },
  ],
  plans: [
    { name: "3-day lunch plan", priceCents: 3499, meals: 3, detail: "Choose any 3 weekdays", validity: "Flexible weekday lunches", featured: false },
    { name: "5-day lunch plan", priceCents: 5499, meals: 5, detail: "Monday–Friday", validity: "Your weekday lunch routine", featured: true },
    { name: "20-meal monthly plan", priceCents: 20999, meals: 20, detail: "Prepaid subscription", validity: "A month of lunches, planned ahead", featured: false },
    { name: "Single-day lunch", priceCents: 1299, meals: 1, detail: "Trial or occasional pickup", validity: "No subscription", featured: false },
  ],
  addons: [
    { name: "Soup", priceCents: 299 },
    { name: "Dessert", priceCents: 299 },
    { name: "Extra curry", priceCents: 399 },
    { name: "2 chapatis", priceCents: 299 },
    { name: "Buttermilk", priceCents: 199 },
  ],
};

export const lunchPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;

// Add-on bit positions are part of persisted cart IDs; keep their order stable.
export const lunchAddonsFor = (mask: number) => dailyLunch.addons.filter((_, index) => mask & (1 << index));
export const lunchPlanTotal = (plan: { priceCents: number; meals: number }, mask: number) =>
  plan.priceCents + lunchAddonsFor(mask).reduce((sum, addon) => sum + addon.priceCents * plan.meals, 0);
export const lunchCartId = (meals: number, mask: number) => `daily-lunch-${meals}-extras-${mask}`;
