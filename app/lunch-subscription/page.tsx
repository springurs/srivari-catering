import { Suspense } from "react";
import { SiteFrame } from "../components/site-frame";
import { LunchSubscription } from "./subscription";
import "../checkout/checkout.css";
import "./subscription.css";

export const metadata = { title: "Subscribe to a meal plan | Srivari", robots: { index: false, follow: false } };

export default function LunchSubscriptionPage() {
  return <SiteFrame currentPage="checkout"><section className="subscription-page"><Suspense fallback={<p role="status">Loading your plan…</p>}><LunchSubscription /></Suspense></section></SiteFrame>;
}
