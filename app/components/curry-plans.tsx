"use client";

import Link from "next/link";
import { curryOptions, curryPlans, curryId } from "../data/curry-plans";
import { lunchPrice } from "../data/daily-lunch";
import { withSandboxFlag } from "../data/local-checkout-mode";
import { useLocalSandboxFlag } from "../lib/local-checkout-mode";
import { Icon } from "./catering-icons";

export function CurryPlans() {
  const sandbox = useLocalSandboxFlag();
  return <CurryPlansContent sandbox={sandbox} />;
}

export function CurryPlansContent({ sandbox = false }: { sandbox?: boolean }) {
  return <section className="daily-lunch-section curry-plans" id="curry-plans" aria-labelledby="curry-title">
    <header>
      <p className="eyebrow">Authentic Telugu &amp; Tamil Homestyle Cooking</p>
      <h2 id="curry-title">Skip the Cooking. Not the Tradition.</h2>
      <p>Pure Vegetarian • Fresh Daily • Rotating Menu</p>
      <p>Choose any three from the available daily selections.</p>
      <p className="curry-menu">{curryOptions.join(" • ")}</p>
    </header>
    <div className="lunch-plan-grid">{curryPlans.map(plan =>
      <article key={plan.meals} className={`lunch-plan-card${plan.meals === 5 ? " is-featured" : ""}`}>
        <span className="lunch-plan-meals">{plan.meals * 3} × 16 oz curries</span>
        <h3>{plan.name}</h3>
        <p>{plan.detail}</p>
        <p className="lunch-plan-price">{lunchPrice(plan.priceCents)}
          <span>{plan.meals === 10 ? "2 × $109.99" : "3 curries per pickup"}</span>
        </p>
        <Link className="lunch-plan-select" href={withSandboxFlag(`/lunch-subscription?plan=${curryId(plan.meals)}`, sandbox)} aria-label={`Subscribe to ${plan.name}`}>Subscribe <Icon name="arrow" /></Link>
      </article>
    )}</div>
    <p className="lunch-plans-footnote">Weekday pickup from January 4, 2027 · Prices before tax · No automatic renewal</p>
  </section>;
}
