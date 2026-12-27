import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { dailyLunch } from "../data/daily-lunch";
import { Icon } from "./catering-icons";
import { DailyLunchPlans, DailyLunchPlansContent } from "./daily-lunch-plans";

export function DailyLunchSection() {
  return (
    <section className="daily-lunch-section" id="daily-lunch-plan" aria-labelledby="daily-lunch-title">
      <div className="lunch-overview">
      <header className="daily-lunch-heading">
        <div className="lunch-banner-copy">
          <p className="eyebrow">SRIVARI · DAILY LUNCH PLANS</p>
          <h2 id="daily-lunch-title">Homestyle cooking.<br /><span>Your daily lunch, sorted.</span></h2>
          <p className="lunch-subscription-heading">Weekly &amp; monthly lunch subscriptions · Starts Jan 4, 2027</p>
          <p>A little comfort in every lunch box. Enjoy rice, warm phulkas and South Indian favourites, freshly prepared for your weekdays.</p>
          <div className="lunch-banner-actions"><a href="#lunch-plan-options">Find your lunch plan <Icon name="arrow" /></a><span className="lunch-weekday-pill"><Icon name="calendar" /> Mon–Fri · Vegetarian</span></div>
        </div>
        <div className="lunch-hero-meals">
          <Image src="/images/lunch-tiffin-feast.webp" alt="South Indian vegetarian rice, phulkas, dal and vegetable dishes in steel bowls beside traditional tiffin carriers" fill sizes="(max-width: 760px) 100vw, 55vw" />
        </div>
      </header>

      <div className="lunch-menu-grid">
        <article className="lunch-combo" aria-labelledby="lunch-combo-title">
          <div className="lunch-combo-copy">
            <p className="lunch-panel-kicker">WHAT’S INCLUDED</p>
            <div className="lunch-combo-heading"><h3 id="lunch-combo-title">What each lunch box includes</h3></div>
            <p>A complete vegetarian meal with familiar, home-style favourites.</p>
            <ul>{dailyLunch.inclusions.map((item) => {
              const [name, portion] = item.split(" – ");
              return <li key={item}><Icon name="check" /><span>{name}{portion && <small>{portion}</small>}</span></li>;
            })}</ul>
          </div>
          <div className="lunch-kitchen-art" aria-hidden="true"><Image src="/images/lunch-home-kitchen-sketch.webp" alt="" fill sizes="(max-width: 760px) 90vw, 45vw" /></div>
        </article>

        <article className="lunch-rotation" aria-labelledby="lunch-rotation-title">
          <header className="lunch-card-heading lunch-rotation-heading">
            <div className="lunch-menu-label"><span><Icon name="calendar" /> WEEKDAY MENU</span><span>MON–FRI</span></div>
            <h3 id="lunch-rotation-title">Your weekday lunch menu.</h3>
            <p>A sample rotation of South Indian favourites.</p>
          </header>
          <ol className="lunch-week lunch-week-calendar">{dailyLunch.rotation.map((menu) => <li key={menu.day}>
            <div className="lunch-day-visual">
              <abbr title={menu.day}>{menu.short}</abbr>
              <div className="lunch-day-image"><Image src={menu.image} alt={menu.imageAlt} fill sizes="(max-width: 380px) 72px, 86px" /></div>
            </div>
            <div className="lunch-day-copy"><span className="lunch-day-name">{menu.day}</span><h4>{menu.name}</h4><p>{menu.dishes}</p></div>
          </li>)}</ol>
        </article>
      </div>

      </div>

      <Suspense fallback={<DailyLunchPlansContent />}><DailyLunchPlans /></Suspense>

      <div className="lunch-enquiry"><div><h3>A better lunch break starts here.</h3><p>Ask our team about today’s menu and starting your lunch plan.</p></div><div className="lunch-enquiry-actions"><Link className="lunch-enquiry-button" href="/contact">Ask about lunch plans</Link><a href="tel:+14088930438">Call (408) 893-0438</a></div></div>
    </section>
  );
}
