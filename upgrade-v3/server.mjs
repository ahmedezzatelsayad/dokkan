// Dokkan v3 reference API — free store, annual order activation, Meta tracking.
// Production target: Cloudflare Worker + D1 (see backend/migration-002.sql).
// This Node version is a runnable, testable implementation of the same contract.
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8791);
const SECRET = process.env.JWT_SECRET || 'dev-only-change-me';
const PAYMENT_MODE = process.env.PAYMENT_MODE || 'test'; // test | live
const META_LIVE = process.env.META_CAPI_ENABLED === '1';
const DB_FILE = process.env.DB_FILE || '';
const PRICE_EGP = 250, PRICE_USD = 5, YEAR_MS = 365 * 24 * 3600 * 1000;
const EVENTS = ['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 'Purchase'];

let db = { users: [], stores: [], products: [], orders: [], payments: [], events: [], metaOutbox: [], apiKeys: [] };
if (DB_FILE && fs.existsSync(DB_FILE)) { try { db = { ...db, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) }; } catch {} }
const save = () => { if (DB_FILE) fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); };
const uid = p => p + '_' + crypto.randomUUID().replace(/-/g, '').slice(0, 18);
const now = () => new Date().toISOString();
const sha256 = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const hashPass = (pass, salt) => crypto.pbkdf2Sync(pass, salt, 120000, 32, 'sha256').toString('base64');
const b64url = b => Buffer.from(b).toString('base64url');
const sign = payload => {
  const h = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const b = b64url(JSON.stringify(payload));
  const s = crypto.createHmac('sha256', SECRET).update(h + '.' + b).digest('base64url');
  return `${h}.${b}.${s}`;
};
const verify = token => {
  try {
    const [h, b, s] = token.split('.');
    const exp = crypto.createHmac('sha256', SECRET).update(h + '.' + b).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(s), Buffer.from(exp))) return null;
    const p = JSON.parse(Buffer.from(b, 'base64url').toString());
    return p.exp > Math.floor(Date.now() / 1000) ? p : null;
  } catch { return null; }
};
const json = (res, data, status = 200) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,authorization,x-api-key', 'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS' });
  res.end(JSON.stringify(data));
};
const readBody = req => new Promise(resolve => {
  let raw = ''; req.on('data', c => { raw += c; if (raw.length > 1_000_000) req.destroy(); });
  req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); } });
});
const authUser = req => {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return null;
  const p = verify(h.slice(7));
  return p ? db.users.find(u => u.id === p.sub) || null : null;
};
const apiKeyStore = req => {
  const key = req.headers['x-api-key'];
  if (!key) return null;
  const rec = db.apiKeys.find(k => !k.revoked_at && k.key_hash === sha256(key));
  return rec ? db.stores.find(s => s.id === rec.store_id) || null : null;
};
const activation = store => {
  const until = store.orders_active_until ? new Date(store.orders_active_until).getTime() : 0;
  return { active: until > Date.now(), until: store.orders_active_until || null, price_egp: PRICE_EGP, price_usd: PRICE_USD, per_order_commission: 0 };
};
const publicStore = s => ({ id: s.id, name: s.name, slug: s.slug, category: s.category, color: s.color, shipping: s.shipping, orders: activation(s), meta: { pixel_id: s.meta?.pixel_id || '', configured: !!(s.meta?.pixel_id) } });
const ownerStore = s => ({ ...publicStore(s), owner_id: s.owner_id, created_at: s.created_at, meta: { pixel_id: s.meta?.pixel_id || '', ad_account_id: s.meta?.ad_account_id || '', capi_configured: !!s.meta?.capi_token_enc, test_event_code: s.meta?.test_event_code || '' } });

// Token at rest: AES-256-GCM with server secret. Never returned by any endpoint.
function encryptSecret(plain) {
  const key = crypto.createHash('sha256').update(SECRET).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return [iv.toString('base64url'), cipher.getAuthTag().toString('base64url'), enc.toString('base64url')].join('.');
}
function decryptSecret(blob) {
  try {
    const [iv, tag, enc] = blob.split('.').map(x => Buffer.from(x, 'base64url'));
    const key = crypto.createHash('sha256').update(SECRET).digest();
    const d = crypto.createDecipheriv('aes-256-gcm', key, iv); d.setAuthTag(tag);
    return Buffer.concat([d.update(enc), d.final()]).toString('utf8');
  } catch { return ''; }
}

async function recordEvent(store, body, req) {
  const eventName = EVENTS.includes(body.event_name) ? body.event_name : null;
  if (!eventName) return { error: 'حدث غير مدعوم', status: 400 };
  const eventId = String(body.event_id || uid('evt')).slice(0, 80);
  if (db.events.some(e => e.store_id === store.id && e.event_id === eventId)) return { duplicate: true, event_id: eventId };
  const ev = {
    id: uid('ev'), store_id: store.id, event_name: eventName, event_id: eventId,
    value: Number(body.value) || 0, currency: body.currency || 'EGP',
    content_ids: Array.isArray(body.content_ids) ? body.content_ids.slice(0, 50) : [],
    source_url: String(body.source_url || '').slice(0, 500), created_at: now()
  };
  db.events.push(ev);
  let capi = 'not_configured';
  if (store.meta?.pixel_id && store.meta?.capi_token_enc) {
    const userData = {};
    if (body.phone) userData.ph = [sha256(String(body.phone).replace(/\D/g, ''))];
    if (body.email) userData.em = [sha256(String(body.email).trim().toLowerCase())];
    if (body.fbp) userData.fbp = String(body.fbp).slice(0, 200);
    if (body.fbc) userData.fbc = String(body.fbc).slice(0, 300);
    const payload = { data: [{ event_name: eventName, event_time: Math.floor(Date.now() / 1000), event_id: eventId, action_source: 'website', event_source_url: ev.source_url, user_data: userData, custom_data: { value: ev.value, currency: ev.currency, content_ids: ev.content_ids, content_type: 'product' } }], ...(store.meta.test_event_code ? { test_event_code: store.meta.test_event_code } : {}) };
    if (META_LIVE) {
      try {
        const token = decryptSecret(store.meta.capi_token_enc);
        const r = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(store.meta.pixel_id)}/events?access_token=${encodeURIComponent(token)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
        capi = r.ok ? 'sent' : 'meta_error_' + r.status;
      } catch { capi = 'network_error'; }
    } else capi = 'queued_test_mode';
    db.metaOutbox.push({ id: uid('mo'), store_id: store.id, event_id: eventId, event_name: eventName, status: capi, created_at: now() });
  }
  save();
  return { ok: true, event_id: eventId, pixel_id: store.meta?.pixel_id || null, capi };
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return json(res, {}, 204);
  const url = new URL(req.url, 'http://localhost');
  const pathName = url.pathname.replace(/\/+$/, '') || '/';
  const m = req.method;
  const body = ['POST', 'PATCH', 'PUT'].includes(m) ? await readBody(req) : {};
  try {
    if (pathName === '/' && m === 'GET') {
      const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(html);
    }
    if (pathName === '/api/health') return json(res, { ok: true, service: 'dokkan-v3', payment_mode: PAYMENT_MODE, meta_live: META_LIVE, pricing: { store_creation: 0, annual_orders_egp: PRICE_EGP, annual_orders_usd: PRICE_USD, per_order_commission: 0 } });

    if (pathName === '/api/auth/register' && m === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, { error: 'بريد غير صحيح' }, 400);
      if (String(body.password || '').length < 8) return json(res, { error: 'كلمة المرور 8 حروف على الأقل' }, 400);
      if (db.users.some(u => u.email === email)) return json(res, { error: 'البريد مسجل بالفعل' }, 409);
      const salt = crypto.randomUUID();
      const user = { id: uid('usr'), email, name: String(body.name || email.split('@')[0]).slice(0, 80), salt, pass_hash: hashPass(body.password, salt), created_at: now() };
      db.users.push(user); save();
      return json(res, { token: sign({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 2592000 }), user: { id: user.id, email, name: user.name } }, 201);
    }
    if (pathName === '/api/auth/login' && m === 'POST') {
      const u = db.users.find(x => x.email === String(body.email || '').trim().toLowerCase());
      if (!u || hashPass(String(body.password || ''), u.salt) !== u.pass_hash) return json(res, { error: 'بيانات الدخول غير صحيحة' }, 401);
      return json(res, { token: sign({ sub: u.id, exp: Math.floor(Date.now() / 1000) + 2592000 }), user: { id: u.id, email: u.email, name: u.name } });
    }

    if (pathName === '/api/me' && m === 'GET') {
      const u = authUser(req); if (!u) return json(res, { error: 'unauthorized' }, 401);
      return json(res, { user: { id: u.id, email: u.email, name: u.name }, stores: db.stores.filter(s => s.owner_id === u.id).map(ownerStore) });
    }
    if (pathName === '/api/stores' && m === 'POST') {
      const u = authUser(req); if (!u) return json(res, { error: 'unauthorized' }, 401);
      const slug = String(body.slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (!/^[a-z0-9-]{3,40}$/.test(slug)) return json(res, { error: 'رابط المتجر 3-40 حرف إنجليزي/رقم/شرطة' }, 400);
      if (db.stores.some(s => s.slug === slug)) return json(res, { error: 'الرابط مستخدم بالفعل' }, 409);
      const store = { id: uid('str'), owner_id: u.id, name: String(body.name || 'متجري').slice(0, 100), slug, category: String(body.category || 'متجر عام').slice(0, 60), color: /^#[0-9a-f]{6}$/i.test(body.color || '') ? body.color : '#5B3DF5', shipping: Math.max(0, Number(body.shipping ?? 45)), orders_active_until: null, meta: {}, created_at: now() };
      db.stores.push(store); save();
      return json(res, { store: ownerStore(store), message: 'المتجر اتفتح مجانًا. استقبال الطلبات يتفعل بعد شحن 250 جنيه أو 5 دولار لمدة سنة.' }, 201);
    }

    const pub = pathName.match(/^\/api\/public\/([^/]+)(\/.*)?$/);
    if (pub) {
      const store = db.stores.find(s => s.slug === pub[1]);
      if (!store) return json(res, { error: 'store not found' }, 404);
      const sub = pub[2] || '';
      if (sub === '' && m === 'GET') return json(res, { store: publicStore(store), products: db.products.filter(p => p.store_id === store.id && p.active !== false) });
      if (sub === '/events' && m === 'POST') {
        const r = await recordEvent(store, body, req);
        return json(res, r, r.status || 200);
      }
      if (sub === '/orders' && m === 'POST') {
        if (!activation(store).active) return json(res, { error: 'المتجر يعمل مجانًا، لكن استقبال الطلبات يحتاج تفعيل 250 جنيه أو 5 دولار لمدة سنة', code: 'ORDERS_NOT_ACTIVE', activation: activation(store) }, 402);
        const phone = String(body.phone || '').replace(/[\s-]/g, '');
        if (!/^01[0-9]{9}$/.test(phone)) return json(res, { error: 'رقم موبايل مصري غير صحيح' }, 400);
        const items = Array.isArray(body.items) ? body.items : [];
        const lines = []; let subtotal = 0;
        for (const it of items) {
          const p = db.products.find(x => x.id === it.id && x.store_id === store.id);
          if (!p) continue;
          const qty = Math.max(1, Math.min(50, Number(it.qty) || 1));
          subtotal += p.price * qty; lines.push({ id: p.id, name: p.name, price: p.price, qty });
        }
        if (!lines.length) return json(res, { error: 'السلة فاضية أو المنتجات غير متاحة' }, 400);
        const shipping = store.shipping || 0;
        const code = 4001 + db.orders.filter(o => o.store_id === store.id).length;
        const order = { id: uid('ord'), store_id: store.id, code, customer: String(body.customer || '').slice(0, 80), phone, city: String(body.city || '').slice(0, 60), address: String(body.address || '').slice(0, 300), notes: String(body.notes || '').slice(0, 300), items: lines, subtotal, shipping, discount: 0, total: subtotal + shipping, status: 'جديد', source: String(body.source || 'المتجر').slice(0, 60), payment: 'الدفع عند الاستلام', created_at: now() };
        db.orders.push(order); save();
        const ev = await recordEvent(store, { event_name: 'Purchase', event_id: body.event_id || ('purchase_' + order.id), value: order.total, currency: 'EGP', content_ids: lines.map(l => l.id), phone, email: body.email, fbp: body.fbp, fbc: body.fbc, source_url: body.source_url }, req);
        return json(res, { order, meta_event: ev }, 201);
      }
      return json(res, { error: 'not found' }, 404);
    }

    const sm = pathName.match(/^\/api\/stores\/([^/]+)(\/.*)?$/);
    if (sm) {
      const u = authUser(req);
      const keyStore = apiKeyStore(req);
      const store = db.stores.find(s => s.id === sm[1]);
      if (!store) return json(res, { error: 'store not found' }, 404);
      const isOwner = u && store.owner_id === u.id;
      const viaKey = keyStore && keyStore.id === store.id;
      if (!isOwner && !viaKey) return json(res, { error: 'unauthorized' }, 401);
      const sub = sm[2] || '';

      if (sub === '' && m === 'GET') return json(res, { store: ownerStore(store) });
      if (sub === '/overview' && m === 'GET') {
        const orders = db.orders.filter(o => o.store_id === store.id);
        const events = db.events.filter(e => e.store_id === store.id);
        const byEvent = Object.fromEntries(EVENTS.map(e => [e, events.filter(x => x.event_name === e).length]));
        const customers = new Map();
        for (const o of orders) { const c = customers.get(o.phone) || { name: o.customer, phone: o.phone, city: o.city, orders: 0, total: 0, last_order_at: o.created_at }; c.orders++; c.total += o.total; if (o.created_at > c.last_order_at) c.last_order_at = o.created_at; customers.set(o.phone, c); }
        return json(res, { store: ownerStore(store), kpi: { orders: orders.length, revenue: orders.filter(o => o.status !== 'ملغي').reduce((s, o) => s + o.total, 0), products: db.products.filter(p => p.store_id === store.id).length, customers: customers.size }, funnel: byEvent, conversion_rate: byEvent.PageView ? +(byEvent.Purchase / byEvent.PageView * 100).toFixed(2) : 0, recent_orders: orders.slice(-10).reverse() });
      }
      if (sub === '/products' && m === 'GET') return json(res, { products: db.products.filter(p => p.store_id === store.id) });
      if (sub === '/products' && m === 'POST') {
        if (!String(body.name || '').trim() || !(Number(body.price) > 0)) return json(res, { error: 'اسم وسعر موجب مطلوبان' }, 400);
        const p = { id: uid('prd'), store_id: store.id, name: String(body.name).slice(0, 140), price: Number(body.price), old_price: Number(body.old_price) || 0, category: String(body.category || 'متجر عام').slice(0, 60), description: String(body.description || '').slice(0, 1000), emoji: String(body.emoji || '🛍️').slice(0, 8), stock: Number(body.stock) || 0, active: true, created_at: now() };
        db.products.push(p); save(); return json(res, { product: p }, 201);
      }
      const pm = sub.match(/^\/products\/([^/]+)$/);
      if (pm && m === 'PATCH') {
        const p = db.products.find(x => x.id === pm[1] && x.store_id === store.id); if (!p) return json(res, { error: 'not found' }, 404);
        for (const k of ['name', 'price', 'old_price', 'category', 'description', 'emoji', 'stock', 'active']) if (body[k] !== undefined) p[k] = k.includes('price') || k === 'stock' ? Number(body[k]) : body[k];
        save(); return json(res, { product: p });
      }
      if (pm && m === 'DELETE') { db.products = db.products.filter(x => !(x.id === pm[1] && x.store_id === store.id)); save(); return json(res, { deleted: true }); }

      if (sub === '/orders' && m === 'GET') return json(res, { orders: db.orders.filter(o => o.store_id === store.id).slice().reverse() });
      const om = sub.match(/^\/orders\/([^/]+)$/);
      if (om && m === 'PATCH') {
        const o = db.orders.find(x => x.id === om[1] && x.store_id === store.id); if (!o) return json(res, { error: 'not found' }, 404);
        if (!['جديد', 'تم التأكيد', 'تم الشحن', 'تم التسليم', 'ملغي'].includes(body.status)) return json(res, { error: 'حالة غير صحيحة' }, 400);
        o.status = body.status; save(); return json(res, { order: o });
      }
      if (sub === '/customers' && m === 'GET') {
        const map = new Map();
        for (const o of db.orders.filter(x => x.store_id === store.id)) { const c = map.get(o.phone) || { name: o.customer, phone: o.phone, city: o.city, orders: 0, total: 0, last_order_at: o.created_at }; c.orders++; c.total += o.total; if (o.created_at > c.last_order_at) c.last_order_at = o.created_at; map.set(o.phone, c); }
        return json(res, { customers: [...map.values()].sort((a, b) => b.total - a.total) });
      }

      if (sub === '/wallet' && m === 'GET') return json(res, { activation: activation(store), payments: db.payments.filter(p => p.store_id === store.id).slice().reverse(), methods: [{ id: 'egypt_wallet', label: 'محفظة موبايل مصر', amount: PRICE_EGP, currency: 'EGP' }, { id: 'paypal', label: 'PayPal', amount: PRICE_USD, currency: 'USD' }], note: 'دفعة سنوية واحدة. لا عمولة على الطلب مهما زاد العدد خلال سنة التفعيل.' });
      if (sub === '/wallet/checkout' && m === 'POST') {
        if (!isOwner) return json(res, { error: 'owner only' }, 403);
        const method = body.method === 'paypal' ? 'paypal' : 'egypt_wallet';
        const payment = { id: uid('pay'), store_id: store.id, method, amount: method === 'paypal' ? PRICE_USD : PRICE_EGP, currency: method === 'paypal' ? 'USD' : 'EGP', status: 'pending', provider_ref: null, created_at: now(), paid_at: null };
        db.payments.push(payment); save();
        return json(res, { payment, next: PAYMENT_MODE === 'test' ? 'وضع اختبار: أكّد الدفع من endpoint التأكيد التجريبي. في الإنتاج يأتي التأكيد من Webhook المحفظة/PayPal فقط.' : 'حوّل التاجر إلى صفحة مزود الدفع ثم فعّل من Webhook موثّق فقط.' }, 201);
      }
      const paym = sub.match(/^\/wallet\/payments\/([^/]+)\/confirm-test$/);
      if (paym && m === 'POST') {
        if (PAYMENT_MODE !== 'test') return json(res, { error: 'التأكيد التجريبي معطل في الإنتاج' }, 403);
        if (!isOwner) return json(res, { error: 'owner only' }, 403);
        const p = db.payments.find(x => x.id === paym[1] && x.store_id === store.id); if (!p) return json(res, { error: 'not found' }, 404);
        if (p.status !== 'paid') {
          p.status = 'paid'; p.paid_at = now(); p.provider_ref = 'TEST-' + p.id;
          const base = Math.max(Date.now(), store.orders_active_until ? new Date(store.orders_active_until).getTime() : 0);
          store.orders_active_until = new Date(base + YEAR_MS).toISOString();
        }
        save(); return json(res, { payment: p, activation: activation(store) });
      }

      if (sub === '/meta' && m === 'GET') return json(res, { meta: ownerStore(store).meta, events: EVENTS, limits: 'بدون Pixel ID وCAPI token من التاجر لا تصل أحداث إلى Meta. Ad Account ID وحده لا يمنح قراءة نتائج الإعلانات؛ قراءة Insights تحتاج صلاحية/توكن إعلانات من التاجر.' });
      if (sub === '/meta' && m === 'PATCH') {
        if (!isOwner) return json(res, { error: 'owner only' }, 403);
        store.meta = store.meta || {};
        if (body.pixel_id !== undefined) store.meta.pixel_id = String(body.pixel_id).replace(/\D/g, '').slice(0, 30);
        if (body.ad_account_id !== undefined) store.meta.ad_account_id = String(body.ad_account_id).replace(/[^0-9]/g, '').slice(0, 30);
        if (body.test_event_code !== undefined) store.meta.test_event_code = String(body.test_event_code).slice(0, 80);
        if (body.capi_token) store.meta.capi_token_enc = encryptSecret(String(body.capi_token));
        if (body.clear_capi_token) delete store.meta.capi_token_enc;
        save(); return json(res, { meta: ownerStore(store).meta });
      }
      if (sub === '/meta/test-event' && m === 'POST') {
        const r = await recordEvent(store, { event_name: 'PageView', event_id: uid('test'), source_url: body.source_url || '' }, req);
        return json(res, { ...r, hint: store.meta?.test_event_code ? 'ابحث عن الحدث في Events Manager > Test Events' : 'أضف test_event_code لاختبار Events Manager' });
      }
      if (sub === '/analytics' && m === 'GET') {
        const events = db.events.filter(e => e.store_id === store.id);
        return json(res, { funnel: Object.fromEntries(EVENTS.map(e => [e, events.filter(x => x.event_name === e).length])), recent_events: events.slice(-30).reverse(), meta_outbox: db.metaOutbox.filter(x => x.store_id === store.id).slice(-30).reverse() });
      }
      if (sub === '/api-keys' && m === 'GET') return json(res, { keys: db.apiKeys.filter(k => k.store_id === store.id).map(k => ({ id: k.id, name: k.name, prefix: k.prefix, created_at: k.created_at, revoked_at: k.revoked_at })) });
      if (sub === '/api-keys' && m === 'POST') {
        if (!isOwner) return json(res, { error: 'owner only' }, 403);
        const raw = 'dk_live_' + crypto.randomBytes(24).toString('base64url');
        const rec = { id: uid('key'), store_id: store.id, name: String(body.name || 'تكامل').slice(0, 60), prefix: raw.slice(0, 14), key_hash: sha256(raw), created_at: now(), revoked_at: null };
        db.apiKeys.push(rec); save();
        return json(res, { api_key: raw, warning: 'يظهر مرة واحدة فقط. خزّنه في سرّيات نظامك ولا تضعه في كود المتصفح.' }, 201);
      }
      const km = sub.match(/^\/api-keys\/([^/]+)$/);
      if (km && m === 'DELETE') { const k = db.apiKeys.find(x => x.id === km[1] && x.store_id === store.id); if (k) k.revoked_at = now(); save(); return json(res, { revoked: true }); }

      return json(res, { error: 'not found' }, 404);
    }
    return json(res, { error: 'not found' }, 404);
  } catch (e) { return json(res, { error: 'server error', detail: String(e.message || e) }, 500); }
});
server.listen(PORT, () => console.log(`dokkan-v3 http://localhost:${PORT} payment=${PAYMENT_MODE} meta_live=${META_LIVE}`));
