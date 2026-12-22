CREATE TABLE IF NOT EXISTS subscription_signup_emails (
  order_id TEXT NOT NULL REFERENCES checkout_orders(id),
  recipient_kind TEXT NOT NULL CHECK (recipient_kind IN ('customer', 'business')),
  state TEXT NOT NULL DEFAULT 'pending',
  claim_token TEXT,
  claimed_at INTEGER,
  sent_at INTEGER,
  message_id TEXT,
  PRIMARY KEY (order_id, recipient_kind)
);
