import Link from "next/link";
import Image from "next/image";
import { orderingPartners } from "../data/ordering-partners";
import { Icon } from "./catering-icons";

export function OrderingPartners() {
  return (
    <section className="ordering-partners" id="ordering-partners" aria-labelledby="ordering-partners-title">
      <div className="ordering-partners-photo" aria-hidden="true">
        <Image src="/images/south-indian-feast.png" alt="" fill sizes="(max-width: 760px) 100vw, 65vw" />
      </div>
      <div className="ordering-partners-copy">
        <p className="eyebrow">CATERING, YOUR WAY</p>
        <h2 id="ordering-partners-title">Your gathering. Our food.<br /><em>Your favourite ordering partner.</em></h2>
        <p>Office lunch, family get-together, or a reason to celebrate? Order Srivari catering online through the platform you love.</p>
      </div>
      <div className="ordering-partners-grid">
        {orderingPartners.map((partner) => (
          <article className={`ordering-partner-card ordering-partner-${partner.id}`} key={partner.id}>
            <div className="ordering-partner-brand"><h3><Image className="ordering-partner-logo" src={`/images/partners/${partner.id}.svg`} alt={partner.name} width={200} height={56} /></h3><span className="ordering-partner-icon"><Icon name="cart" /></span></div>
            <p className="ordering-partner-label">{partner.label}</p>
            <p className="ordering-partner-description">{partner.description}</p>
            <a className="button" href={partner.url} target="_blank" rel="noopener noreferrer">
              Order on {partner.name}<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </article>
        ))}
      </div>
      <div className="ordering-partners-footer">
        <p>For a custom menu or event requirements, <Link href="/contact">talk to our catering team</Link>.</p>
        <p>Menus, prices, availability, and delivery options are shown on each partner’s website.</p>
      </div>
    </section>
  );
}
