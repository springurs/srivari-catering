import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteFrame } from "../components/site-frame";
import { OccasionPackages } from "../components/catering-interactions";
import { DailyLunchSection } from "../components/daily-lunch-section";
import { CurryPlans, CurryPlansContent } from "../components/curry-plans";
import { ALaCarteSection } from "../components/a-la-carte-section";
import { services } from "../data/services";
import { pageMetadata, pageStructuredData, siteUrl } from "../data/site-seo";
import "./services.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return services.map(({ slug }) => ({ service: slug }));
}

type Props = { params: Promise<{ service: string }> };
async function getService(params: Props["params"]) {
  const { service } = await params;
  const item = services.find(entry => entry.slug === service);
  if (!item) notFound();
  return { ...item, path: `/${item.slug}` as const, title: `${item.heading} | Srivari` };
}

export async function generateMetadata({ params }: Props) {
  const { title, description, path, image, heading } = await getService(params);
  const meta = pageMetadata(title, description, path);
  const images = [{ url: siteUrl + image, alt: heading }];
  return { ...meta, openGraph: { ...meta.openGraph, images }, twitter: { ...meta.twitter, images } };
}

export default async function ServicePage({ params }: Props) {
  const item = await getService(params);
  const schema = pageStructuredData(item.title, item.description, item.path);
  return <SiteFrame currentPage="service">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <article className="service-intro">
      <header>
        <div>
          <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <span aria-current="page">{item.label}</span></nav>
          <h1>{item.heading}</h1>
          <p>{item.intro}</p>
          <Link className="service-action" href={item.href}>{item.action} <span aria-hidden="true">→</span></Link>
        </div>
        <figure><Image src={item.image} alt="" fill sizes="(max-width: 800px) 100vw, 35vw" loading="eager" /></figure>
      </header>
      <div className="service-details">{item.details.map(([heading, text]) =>
        <section key={heading}><h2>{heading}</h2><p>{text}</p></section>
      )}</div>
      {item.slug !== "daily-lunch-subscriptions" && <address>Srivari · 3180 Santa Rita Rd, Pleasanton, CA 94566 <a href="tel:+14088930438">(408) 893-0438</a></address>}
    </article>
    {item.slug === "vegetarian-catering-pleasanton" && <OccasionPackages />}
    {item.slug === "daily-lunch-subscriptions" && <DailyLunchSection />}
    {item.slug === "weekly-curry-subscriptions" && <Suspense fallback={<CurryPlansContent />}><CurryPlans /></Suspense>}
    {item.slug === "a-la-carte-catering-trays" && <ALaCarteSection />}
    <nav className="service-related" aria-label="More from Srivari">
      {services.filter(entry => entry.slug !== item.slug).map(entry =>
        <Link key={entry.slug} href={`/${entry.slug}`}>{entry.label} <span aria-hidden="true">↗</span></Link>)}
    </nav>
  </SiteFrame>;
}
