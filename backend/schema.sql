-- Dokkan backend schema (SQLite / Cloudflare D1)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
  pass_hash TEXT NOT NULL, salt TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS stores (
  id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL,
  theme TEXT DEFAULT 'general', color TEXT DEFAULT '#5B3DF5', category TEXT, country TEXT DEFAULT 'مصر',
  cod INTEGER DEFAULT 1, shipping INTEGER DEFAULT 45, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY, store_id TEXT NOT NULL, user_id TEXT, email TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'manager',
  perms TEXT NOT NULL DEFAULT '{}', status TEXT DEFAULT 'active', created_at TEXT NOT NULL,
  UNIQUE(store_id, email)
);
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY, store_id TEXT NOT NULL, name TEXT NOT NULL, price REAL NOT NULL, old_price REAL DEFAULT 0,
  emoji TEXT DEFAULT '🛍️', category TEXT, description TEXT, stock INTEGER DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS coupons (
  id TEXT PRIMARY KEY, store_id TEXT NOT NULL, code TEXT NOT NULL, type TEXT NOT NULL, value REAL NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, store_id TEXT NOT NULL, code INTEGER NOT NULL, customer TEXT NOT NULL, phone TEXT NOT NULL,
  city TEXT, address TEXT, notes TEXT, items TEXT NOT NULL, subtotal REAL NOT NULL, shipping REAL NOT NULL,
  discount REAL DEFAULT 0, total REAL NOT NULL, status TEXT DEFAULT 'جديد', source TEXT, acceptance INTEGER DEFAULT 75,
  payment TEXT DEFAULT 'الدفع عند الاستلام', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS landing_pages (
  id TEXT PRIMARY KEY, store_id TEXT NOT NULL, title TEXT NOT NULL, sub TEXT, price REAL, html TEXT, source TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS upsells (
  id TEXT PRIMARY KEY, store_id TEXT NOT NULL, name TEXT NOT NULL, trigger_product TEXT, offer_product TEXT,
  kind TEXT NOT NULL DEFAULT 'cross_sell', config TEXT DEFAULT '{}', active INTEGER DEFAULT 1, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS catalog_sources (
  id TEXT PRIMARY KEY, store_id TEXT NOT NULL, name TEXT NOT NULL, url TEXT, items_count INTEGER DEFAULT 0,
  last_sync TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS addons (
  store_id TEXT NOT NULL, key TEXT NOT NULL, enabled INTEGER DEFAULT 0, config TEXT DEFAULT '{}',
  PRIMARY KEY (store_id, key)
);
CREATE INDEX IF NOT EXISTS idx_products_store ON products(store_id);
CREATE INDEX IF NOT EXISTS idx_orders_store ON orders(store_id);
CREATE INDEX IF NOT EXISTS idx_members_store ON members(store_id);
