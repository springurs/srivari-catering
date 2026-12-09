import Link from "next/link";

export function HolidayOfferBanner({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={`holiday-catering-offer${compact ? " is-compact" : ""}`} aria-label="Holiday catering offer">
      <div className="holiday-catering-offer-badge"><strong>10%</strong><span>OFF</span></div>
      <div className="holiday-catering-offer-copy">
        <p className="holiday-catering-offer-label">A LITTLE EXTRA HOLIDAY JOY</p>
        <h2>Celebrate more. Save on your feast.</h2>
        <p><strong>10% off all catering orders over $500</strong> for the holiday season.</p>
        <p className="holiday-catering-offer-detail">Mention this holiday offer when contacting our catering team.</p>
      </div>
      <Link className="holiday-catering-offer-link" href="/contact">Claim your holiday offer</Link>
    </aside>
  );
}
