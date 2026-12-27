"use client";

import Image from "next/image";
import Link from "next/link";
import { dailyLunch, lunchPrice } from "../data/daily-lunch";
import { Icon } from "./catering-icons";
import { useLocalSandboxFlag } from "../lib/local-checkout-mode";
import { withSandboxFlag } from "../data/local-checkout-mode";

export function DailyLunchPlans() {
  const sandbox = useLocalSandboxFlag();
  return <DailyLunchPlansContent sandbox={sandbox} />;
}

export function DailyLunchPlansContent({ sandbox = false }: { sandbox?: boolean }) {
  return <div id="lunch-plan-options" className="lunch-plan-options">
      <div className="lunch-plans-heading"><div><p className="eyebrow">YOUR LUNCH, SORTED</p><h3>A plan for your kind of week.</h3><p>Subscriptions begin January 4, 2027. Find your weekday routine.</p></div><p className="lunch-plan-assurance"><Icon name="check" /> One prepaid purchase<span>No automatic renewal</span></p></div>
      <div className="lunch-plan-grid">{dailyLunch.plans.map((plan) => {
        const savings = dailyLunch.priceCents * plan.meals - plan.priceCents;
        return <article className={`lunch-plan-card${plan.featured ? " is-featured" : ""}`} key={plan.name}>
          <div className="lunch-plan-card-top"><span className="lunch-plan-meals"><Icon name="menu" />{plan.meals} {plan.meals === 1 ? "meal" : "meals"}</span>{plan.featured && <span className="lunch-plan-ribbon">Recommended</span>}</div>
          <div className="lunch-plan-artwork" data-carriers={plan.meals === 20 ? "three" : plan.meals === 1 ? "one" : "two"} aria-hidden="true">
            {plan.meals > 1 && <Image className="lunch-plan-carrier lunch-plan-carrier-back" src="/images/lunch-carrier-cutout.webp" alt="" width={205} height={290} sizes="205px" />}
            {plan.meals === 20 && <Image className="lunch-plan-carrier lunch-plan-carrier-middle" src="/images/lunch-carrier-cutout.webp" alt="" width={205} height={290} sizes="205px" />}
            <Image className="lunch-plan-carrier lunch-plan-carrier-front" src="/images/lunch-carrier-cutout.webp" alt="" width={205} height={290} sizes="205px" />
          </div>
          <h4>{plan.name}</h4>
          <p className="lunch-plan-price">{lunchPrice(plan.priceCents)}<span>{plan.meals === 1 ? "One lunch, no commitment" : <><strong>{lunchPrice(Math.round(plan.priceCents / plan.meals))}</strong> per meal</>}</span></p>
          <ul className="lunch-plan-benefits"><li><Icon name="calendar" /><span>{plan.meals === 1 ? plan.detail : plan.detail === "Prepaid subscription" ? "20 weekday lunches" : plan.detail}</span></li><li><Icon name="check" /><span>Complete vegetarian lunch box</span></li><li><Icon name="menu" /><span>Optional sides at the next step</span></li></ul>
          <p className="lunch-plan-saving">{savings > 0 ? <>Save <strong>{lunchPrice(savings)}</strong><span>vs. {plan.meals} single-day lunches</span></> : <><strong>Try your first lunch</strong><span>Perfect for occasional pickup</span></>}</p>
          <Link className="lunch-plan-select" href={withSandboxFlag(`/lunch-subscription?plan=${plan.meals}`, sandbox)} aria-label={`Subscribe to ${plan.name}`}>Subscribe<Icon name="arrow" /></Link>
        </article>;
      })}</div>

      <p className="lunch-plans-footnote"><Icon name="calendar" /> Starts January 4, 2027 · Weekday pickup<span>Prices before tax and optional extras.</span></p>
    </div>;
}
