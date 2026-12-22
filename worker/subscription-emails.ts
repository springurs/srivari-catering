import { lunchDateLabel } from "../app/data/lunch-schedule";
import { cartLines, formatMoney } from "../app/data/checkout-menu";
import { validateSubscriptionContact } from "../app/data/checkout-contact";
import type { ReportDatabase, ReportEmail } from "./daily-reports";

export type SubscriptionEmailEnv = {
  REPORT_DB?: ReportDatabase;
  SUBSCRIPTION_EMAIL?: { send: (message: ReportEmail) => Promise<{ messageId: string }> };
  SUBSCRIPTION_EMAIL_FROM?: string;
  SUBSCRIPTION_EMAIL_TO?: string;
};
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);

export function subscriptionEmailReady(env: SubscriptionEmailEnv) {
  return Boolean(env.SUBSCRIPTION_EMAIL && env.SUBSCRIPTION_EMAIL_FROM && env.SUBSCRIPTION_EMAIL_TO);
}

// Signup and paid receipts have separate claims per recipient,
// so a failed business email never resends an already-confirmed customer email.
export async function sendSubscriptionEmails(env: SubscriptionEmailEnv, order: { id: string; payload_json: string; lines_json: string }, totalCents: number, sandbox: boolean, stage: "signup" | "paid" = "paid") {
  const signup = stage === "signup";
  const table = signup ? "subscription_signup_emails" : "lunch_subscription_emails";
  const saved = JSON.parse(order.payload_json);
  if (saved.kind !== "lunch_subscription") return;
  const db = env.REPORT_DB;
  if (!db || !subscriptionEmailReady(env)) throw Error("Subscription email sending is not configured.");
  const contact = validateSubscriptionContact(saved.contact);
  if (!contact) throw Error("Subscription contact is incomplete.");
  const lines = JSON.parse(order.lines_json) as ReturnType<typeof cartLines>;
  const product = lines[0].trayId.startsWith("curry-") ? "curry" : "lunch";
  const confirmation = `SRV-${order.id.toUpperCase()}`;
  const prefix = sandbox ? "[SANDBOX TEST] " : "";
  const resultsByRecipient = await Promise.allSettled((["customer", "business"] as const).map(async recipient => {
    const token = crypto.randomUUID();
    const now = Date.now();
    const claim = await db.prepare(`INSERT INTO ${table} (order_id, recipient_kind, state, claim_token, claimed_at) VALUES (?1, ?2, 'sending', ?3, ?4) ON CONFLICT(order_id, recipient_kind) DO UPDATE SET state = 'sending', claim_token = excluded.claim_token, claimed_at = excluded.claimed_at WHERE state = 'failed' OR (state = 'sending' AND claimed_at < ?4 - 300000)`).bind(order.id, recipient, token, now).run();
    if (!claim.meta.changes) {
      const { results } = await db.prepare(`SELECT state FROM ${table} WHERE order_id = ?1 AND recipient_kind = ?2`).bind(order.id, recipient).all<{ state: string }>();
      if (results[0]?.state === "sent") return;
      throw Error("Subscription email delivery is still in progress; retry.");
    }
    try {
      const subject = signup ? `${prefix}Srivari ${product} subscription received · Payment pending · ${confirmation}` : `${prefix}${recipient === "customer" ? `Your Srivari ${product} subscription is confirmed` : `New paid ${product} subscription`} · ${confirmation}`;
      const text = [
        signup ? (recipient === "customer" ? `Thank you, ${contact.firstName}! We received your ${product} subscription. Payment is pending. Select Pay now on the subscription page to complete your order.` : `New ${product} subscription received. Payment is pending. Wait for payment confirmation before preparing this order.`) :
        recipient === "customer" ? `Thank you, ${contact.firstName}! Your ${product} subscription is confirmed.` : `A new ${product} subscription has been paid.`,
        ...(sandbox ? ["Sandbox test only. No real subscription or food order."] : []),
        `Confirmation: ${confirmation}`, `Subscriber: ${contact.name}`,
        ...lines.map(line => `${line.quantity} × ${line.name}`),
        ...lines.flatMap(line => line.curryChoices ? (line.lunchDates ?? []).map(date =>
          `${lunchDateLabel(date)}: ${line.curryChoices![date].join(", ")}`) : []),
        signup ? `Subtotal before tax: ${formatMoney(totalCents)}` : `Amount paid, including tax: ${formatMoney(totalCents)}`,
        `Preferred pickup time: ${saved.time} Pacific time on each selected pickup day. Our team will confirm timing.`,
        "Pickup: Srivari, 3180 Santa Rita Rd, Pleasanton, CA 94566.",
        "One prepaid purchase. No automatic renewal. Saturdays and Sundays are excluded.",
        ...(recipient === "business" ? [`Customer email: ${contact.email}`, `Customer phone: ${contact.phone}`] : []),
        "Our team will contact you if we have any questions. For help, email srivaripleasanton@gmail.com.",
        "Thank you for choosing Srivari!",
      ].join("\n\n");
      const html = `<!doctype html><html lang="en"><body style="margin:0;padding:24px;background:#f7f0df;color:#432e20;font-family:Arial,sans-serif"><main style="max-width:620px;margin:auto;padding:28px;border:1px solid #d4bd92;border-radius:16px;background:#fffaf0"><p style="color:#425b36;font-size:12px;letter-spacing:2px">SRIVARI · HOMESTYLE ${product === "curry" ? "CURRIES" : "LUNCH"}</p><h1 style="color:#74281e;font-size:26px">${signup ? "Subscription received · Payment pending" : recipient === "customer" ? `Your ${product} plan is ready.` : `New ${product} subscription`}</h1>${text.split("\n\n").map(paragraph => `<p style="font-size:14px;line-height:1.7">${escapeHtml(paragraph)}</p>`).join("")}</main></body></html>`;
      const sent = await env.SUBSCRIPTION_EMAIL!.send({ from: env.SUBSCRIPTION_EMAIL_FROM!, to: recipient === "customer" ? contact.email : env.SUBSCRIPTION_EMAIL_TO!, subject, text, html });
      await db.prepare(`UPDATE ${table} SET state = 'sent', sent_at = ?1, message_id = ?2 WHERE order_id = ?3 AND recipient_kind = ?4 AND claim_token = ?5`).bind(Date.now(), sent.messageId, order.id, recipient, token).run();
    } catch (error) {
      await db.prepare(`UPDATE ${table} SET state = 'failed' WHERE order_id = ?1 AND recipient_kind = ?2 AND claim_token = ?3`).bind(order.id, recipient, token).run();
      throw error;
    }
  }));
  const failure = resultsByRecipient.find(result => result.status === "rejected");
  if (failure) throw failure.reason;
}
