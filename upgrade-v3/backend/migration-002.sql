-- Dokkan v3 migration for Cloudflare D1.
-- Free store creation; orders require annual activation (250 EGP or USD 5).
ALTER TABLE stores ADD COLUMN orders_active_until TEXT;
ALTER TABLE stores ADD COLUMN meta_pixel_id TEXT;
ALTER TABLE stores ADD COLUMN meta_ad_account_id TEXT;
ALTER TABLE stores ADD COLUMN meta_capi_token_enc TEXT;
ALTER TABLE stores ADD COLUMN meta_test_event_code TEXT;

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  method TEXT NOT NULL CHECK(method IN ('egypt_wallet','paypal')),
  amount REAL NOT NULL,
  currency TEXT NOT NULL CHECK(currency IN ('EGP','USD')),
  status TEXT NOT NULL DEFAULT 'pending',
  provider_ref TEXT,
  webhook_event_id TEXT UNIQUE,
  created_at TEXT NOT NULL,
  paid_at TEXT
);
CREATE TABLE IF NOT EXISTS analytics_events (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  event_id TEXT NOT NULL,
  value REAL DEFAULT 0,
  currency TEXT DEFAULT 'EGP',
  content_ids TEXT DEFAULT '[]',
  source_url TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(store_id,event_id)
);
CREATE TABLE IF NOT EXISTS meta_outbox (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  event_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  status TEXT NOT NULL,
  attempts INTEGER DEFAULT 0,
  last_error TEXT,
  created_at TEXT NOT NULL,
  sent_at TEXT
);
CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  name TEXT NOT NULL,
  prefix TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  scopes TEXT NOT NULL DEFAULT '["orders:read","products:read"]',
  created_at TEXT NOT NULL,
  revoked_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_payments_store ON payments(store_id,created_at);
CREATE INDEX IF NOT EXISTS idx_events_store_name ON analytics_events(store_id,event_name,created_at);
CREATE INDEX IF NOT EXISTS idx_meta_outbox_status ON meta_outbox(status,created_at);
CREATE INDEX IF NOT EXISTS idx_api_keys_store ON api_keys(store_id,revoked_at);
