"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CurrySelection } from "../components/curry-selection";
import { curryId, curryPlans, validCurryChoices, type CurryChoices } from "../data/curry-plans";
import { dailyLunch, lunchCartId, lunchPlanTotal, lunchPrice } from "../data/daily-lunch";
import { validateSubscriptionContact } from "../data/checkout-contact";
import { lunchDatesValid, lunchScheduleLabel, pacificToday } from "../data/lunch-schedule";
import { useLocalSandboxFlag } from "../lib/local-checkout-mode";
import { withSandboxFlag } from "../data/local-checkout-mode";
import { LunchDateSelection } from "../components/lunch-date-selection";
import { Icon } from "../components/catering-icons";
import { PaymentStatus } from "../checkout/checkout";

export function LunchSubscription() {
  const params = useSearchParams();
  const sandbox = useLocalSandboxFlag();
  const [config, setConfig] = useState<{ mode: "sandbox" | "live"; mock: boolean } | null>(null);
  const [configError, setConfigError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch(withSandboxFlag("/api/checkout/config", sandbox), { signal: controller.signal }).then(async response => {
      if (!response.ok) throw Error("Subscription payments are temporarily unavailable.");
      const value = await response.json();
      if (!["sandbox", "live"].includes(value.mode)) throw Error("Payment configuration is unavailable.");
      setConfig(value);
    }).catch(error => { if (!controller.signal.aborted) setConfigError(error.message); });
    return () => controller.abort();
  }, [sandbox]);
  if (configError) return <p role="alert">{configError} <Link href="/contact">Contact Srivari</Link></p>;
  if (!config) return <p role="status">Loading your plan…</p>;
  const sessionId = params.get("session_id");
  return <>
    {config.mode === "sandbox" && <p className="checkout-test-note">Sandbox test — no real charge or subscription.</p>}
    {sessionId ? <PaymentStatus sessionId={sessionId} mode={config.mode} sandbox={sandbox} subscription /> : <SubscriptionForm key={`${params.get("plan")}:${sandbox}`} sandbox={sandbox} mock={config.mock} />}
  </>;
}

function SubscriptionForm({ sandbox, mock }: { sandbox: boolean; mock: boolean }) {
  const params = useSearchParams();
  const curry = curryPlans.find(item => curryId(item.meals) === params.get("plan"));
  const plan = curry ?? dailyLunch.plans.find(item => item.meals === Number(params.get("plan")));
  const [today] = useState(pacificToday);
  const [dates, setDates] = useState<string[]>([]);
  const [choices, setChoices] = useState<CurryChoices>({});
  const curryChoices = Object.fromEntries(dates.map(date => [date, choices[date] ?? []]));
  const choicesReady = !curry || validCurryChoices(curryChoices, dates);
  const [extras, setExtras] = useState(0);
  const [time, setTime] = useState("");
  const [contact, setContact] = useState({ firstName: "", lastName: "", email: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const attempt = useRef({ payload: "", id: "" });
  const pending = useRef(false);
  const [registered, setRegistered] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("srivari-lunch-payment-attempt") ?? "null");
      return saved?.registered && saved.plan === params.get("plan") && saved.sandbox === sandbox ? saved as { id: string; payload: string; subtotal: number } : null;
    } catch { return null; }
  });
  if (!plan) return <div className="subscription-empty"><h1>Find your lunch plan.</h1><p>Choose a weekday plan to get started.</p><Link className="button" href={withSandboxFlag("/#lunch-plan-options", sandbox)}>View lunch plans <Icon name="arrow" /></Link></div>;
  if (registered) {
    const saved = JSON.parse(registered.payload);
    return <div className="subscription-summary subscription-pending">
      <p className="subscription-summary-kicker" role="status">SUBSCRIPTION RECEIVED · PAYMENT PENDING</p>
      <h2>{plan.name}</h2>
      <p>{lunchScheduleLabel(saved.cart[0].lunchDates)} · {saved.time} Pacific time</p>
      <p style={{ overflowWrap: "anywhere" }}>SRV-{registered.id.toUpperCase()}</p>
      <p>{mock ? "Test signup only. No email was sent." : `We sent subscription details to ${saved.contact.email} and our team.`}</p>
      <p>{lunchPrice(registered.subtotal)} before tax</p>
      <p>You haven’t been charged. Complete payment to confirm pickup.</p>
      <button type="button" disabled={busy} onClick={async () => {
        if (pending.current) return;
        pending.current = true; setBusy(true); setError("");
        try {
          const response = await fetch(withSandboxFlag("/api/checkout/session", sandbox), {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...saved, orderId: registered.id }),
          });
          const result = await response.json();
          if (!response.ok || !result.url) throw Error(result.error || "Could not open secure payment.");
          const url = new URL(result.url);
          const localMock = mock && result.mock && url.origin === location.origin && url.pathname === "/lunch-subscription" && /^mock_[a-f0-9-]{36}$/i.test(url.searchParams.get("session_id") ?? "");
          if (!localMock && (url.protocol !== "https:" || url.hostname !== "checkout.stripe.com")) throw Error("Invalid payment destination.");
          location.assign(url.href);
        } catch (error) {
          setError(error instanceof Error ? error.message : "Could not open secure payment.");
          pending.current = false; setBusy(false);
        }
      }}>{busy ? "Opening secure payment…" : "Pay now"}</button>
      {error && <p role="alert" className="subscription-error">{error}</p>}
      <button type="button" disabled={busy} onClick={() => {
        try { sessionStorage.removeItem("srivari-lunch-payment-attempt"); } catch { /* Storage unavailable. */ }
        attempt.current = { payload: "", id: "" };
        setError(""); setRegistered(null);
      }}>Start another subscription</button>
    </div>;
  }
  const validDates = Boolean(today) && lunchDatesValid(dates, plan.meals, today);
  const validatedContact = validateSubscriptionContact(contact);
  const total = curry ? curry.priceCents : lunchPlanTotal(plan, extras);
  return <>
    <Link className="subscription-back" href={withSandboxFlag(curry ? "/#curry-plans" : "/#lunch-plan-options", sandbox)}>← All {curry ? "curry" : "lunch"} plans</Link>
    <header className="subscription-heading"><p>SRIVARI · HOMESTYLE {curry ? "CURRIES" : "LUNCH"}</p><h1>{curry ? "Choose your curry pickups." : "Your lunch routine starts here."}</h1><p>Subscribe to your {plan.name}. Weekday pickups begin January 4, 2027.</p></header>
    {params.has("canceled") && <p className="checkout-test-note" role="status">Payment wasn’t completed.</p>}
    <form className="subscription-layout" onSubmit={async event => {
      event.preventDefault();
      if (pending.current) return;
      if (!validatedContact || !validDates || !time) { setError("Enter your first and last name, a valid email and phone number, and choose your pickup dates and pickup time."); return; }
      if (!choicesReady) { setError("Choose three curries for each pickup day."); return; }
      const payload = { kind: "lunch_subscription", cart: [{ trayId: curry ? curryId(plan.meals) : lunchCartId(plan.meals, extras), size: "pack", quantity: 1, lunchDates: dates, ...(curry ? { curryChoices } : {}) }], contact: validatedContact, date: dates[0], time, fulfillment: "pickup" };
      const serialized = JSON.stringify(payload);
      if (attempt.current.payload !== serialized) {
        try {
          const saved = JSON.parse(sessionStorage.getItem("srivari-lunch-payment-attempt") ?? "null");
          attempt.current = saved?.payload === serialized && /^[a-f0-9-]{36}$/i.test(saved.id) ? saved : { payload: serialized, id: crypto.randomUUID() };
          sessionStorage.setItem("srivari-lunch-payment-attempt", JSON.stringify(attempt.current));
        } catch { attempt.current = { payload: serialized, id: crypto.randomUUID() }; }
      }
      pending.current = true; setBusy(true); setError("");
      try {
        const response = await fetch(withSandboxFlag("/api/checkout/subscribe", sandbox), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, orderId: attempt.current.id }) });
        const result = await response.json();
        if (!response.ok || !result.subscribed) {
          if (result.closed) { attempt.current = { payload: "", id: "" }; sessionStorage.removeItem("srivari-lunch-payment-attempt"); }
          throw Error(result.error || "Could not save your subscription.");
        }
        const saved = { ...attempt.current, registered: true, subtotal: result.subtotal, plan: params.get("plan"), sandbox };
        try { sessionStorage.setItem("srivari-lunch-payment-attempt", JSON.stringify(saved)); } catch { /* Payment still works in this tab. */ }
        setRegistered(saved);
        pending.current = false;
        setBusy(false);
        window.scrollTo(0, 0);
      } catch (error) { setError(error instanceof Error ? error.message : "Could not save your subscription."); pending.current = false; setBusy(false); }
    }}>
      <div className="subscription-details">
        <fieldset className="subscription-panel subscription-contact" disabled={busy}><legend>Your contact details</legend><p>All four fields are required. We’ll email your subscription confirmation here.</p><div className="subscription-contact-grid">
          <label>First name<input name="firstName" autoComplete="given-name" required maxLength={60} value={contact.firstName} onChange={e => setContact({ ...contact, firstName: e.target.value })} /></label>
          <label>Last name<input name="lastName" autoComplete="family-name" required maxLength={60} value={contact.lastName} onChange={e => setContact({ ...contact, lastName: e.target.value })} /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} /></label>
          <label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={40} placeholder="(408) 555-0123" value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} /></label>
        </div></fieldset>
        <fieldset className="subscription-panel" disabled={busy}><legend>Your pickup schedule</legend>{today ? <LunchDateSelection meals={plan.meals} today={today} dates={dates} onChange={setDates} /> : <p>Loading available pickup dates…</p>}<label className="subscription-pickup-time">Preferred pickup time<input type="time" name="pickupTime" required value={time} onChange={e => setTime(e.target.value)} /></label><p>Pickup at 3180 Santa Rita Rd, Pleasanton. Our team will confirm timing.</p></fieldset>
        {curry && <CurrySelection dates={dates} choices={choices} onChange={setChoices} busy={busy} />}
        {!curry && <fieldset className="subscription-panel" disabled={busy}><legend>A little extra on the side</legend><p>Optional sides are included with every meal. The amounts below cover all {plan.meals} {plan.meals === 1 ? "meal" : "meals"}.</p><div className="subscription-extras">
          {dailyLunch.addons.map((addon, index) => <label key={addon.name}><input type="checkbox" checked={Boolean(extras & (1 << index))} onChange={() => setExtras(value => value ^ (1 << index))} /><span><strong>{addon.name}</strong><small>{lunchPrice(addon.priceCents)} × {plan.meals} {plan.meals === 1 ? "meal" : "meals"}</small></span><strong>+{lunchPrice(addon.priceCents * plan.meals)}</strong></label>)}
        </div></fieldset>}
      </div>
      <aside className="subscription-summary"><p className="subscription-summary-kicker">YOUR SUBSCRIPTION</p><h2>{plan.name}</h2><p>{curry ? `${plan.meals * 3} × 16 oz curries` : `${plan.meals} weekday lunch${plan.meals === 1 ? "" : "es"}`} · Vegetarian</p><div className="subscription-summary-dates"><Icon name="calendar" /><p>{validDates ? lunchScheduleLabel(dates) : "Choose your pickup dates"}</p></div><dl><div><dt>{curry ? "Curry" : "Lunch"} plan</dt><dd>{lunchPrice(plan.priceCents)}</dd></div>{!curry && <div><dt>Optional sides</dt><dd>{lunchPrice(total - plan.priceCents)}</dd></div>}<div className="subscription-total"><dt>Total before tax</dt><dd>{lunchPrice(total)}</dd></div></dl><p>Tax is calculated at secure payment.</p><button type="submit" disabled={busy || !choicesReady || !validDates || !validatedContact || !time}> {busy ? "Subscribing…" : "Subscribe"}<Icon name="arrow" /></button><p className="subscription-payment-note">Subscribe first, then choose Pay now. No automatic renewal.</p><p className="subscription-payment-note">You and our team will receive an email as soon as you subscribe.</p>{error && <p role="alert" className="subscription-error">{error}</p>}</aside>
    </form>
  </>;
}
