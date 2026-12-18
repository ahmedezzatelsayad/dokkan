// Dokkan API — Cloudflare Worker + D1 (real backend: auth, tenants, roles, add-ons)
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type,authorization',
  'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
  'Content-Type': 'application/json; charset=utf-8'
};
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: CORS });
const uid = (p) => p + '_' + crypto.randomUUID().replace(/-/g, '').slice(0, 18);
const now = () => new Date().toISOString();

async function hashPass(pass, salt) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 60000, hash: 'SHA-256' }, key, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function signJWT(payload, secret) {
  const enc = new TextEncoder();
  const head = b64url(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(head + '.' + body));
  return head + '.' + body + '.' + b64url(sig);
}
async function verifyJWT(token, secret) {
  try {
    const [h, b, s] = token.split('.');
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('HMAC', key, Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), enc.encode(h + '.' + b));
    if (!ok) return null;
    const payload = JSON.parse(atob(b.replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch (e) { return null; }
}

async function getUser(req, env) {
  const h = req.headers.get('authorization') || '';
  if (!h.startsWith('Bearer ')) return null;
  const p = await verifyJWT(h.slice(7), env.JWT_SECRET);
  if (!p) return null;
  return await env.DB.prepare('SELECT id,email,name FROM users WHERE id=?').bind(p.sub).first();
}

async function storeAccess(env, user, storeId) {
  const st = await env.DB.prepare('SELECT * FROM stores WHERE id=?').bind(storeId).first();
  if (!st) return null;
  if (st.owner_id === user.id) return { store: st, role: 'owner', perms: { all: true } };
  const m = await env.DB.prepare("SELECT * FROM members WHERE store_id=? AND user_id=? AND status='active'").bind(storeId, user.id).first();
  if (!m) return null;
  let perms = {}; try { perms = JSON.parse(m.perms || '{}'); } catch (e) {}
  return { store: st, role: m.role, perms };
}
const can = (acc, key) => acc.role === 'owner' || acc.perms.all === true || acc.perms[key] === true;

function discountFor(coupon, subtotal) {
  if (!coupon) return 0;
  return coupon.type === 'percent' ? Math.round(subtotal * coupon.value / 100) : Math.min(coupon.value, subtotal);
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const m = req.method;
    let body = {};
    if (m !== 'GET' && m !== 'DELETE') { try { body = await req.json(); } catch (e) { body = {}; } }
    const q = (k, d) => (url.searchParams.get(k) ?? d);

    try {
      if (path === '/' || path === '/api') return json({ ok: true, service: 'dokkan-api', version: 2 });

      /* ---------------- auth ---------------- */
      if (path === '/api/auth/register' && m === 'POST') {
        const email = (body.email || '').trim().toLowerCase();
        const pass = body.password || '';
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'بريد غير صحيح' }, 400);
        if (pass.length < 8) return json({ error: 'كلمة المرور 8 حروف على الأقل' }, 400);
        const exists = await env.DB.prepare('SELECT id FROM users WHERE email=?').bind(email).first();
        if (exists) return json({ error: 'البريد مسجل بالفعل' }, 409);
        const salt = crypto.randomUUID();
        const id = uid('usr');
        await env.DB.prepare('INSERT INTO users (id,email,name,pass_hash,salt,created_at) VALUES (?,?,?,?,?,?)')
          .bind(id, email, (body.name || '').trim() || email.split('@')[0], await hashPass(pass, salt), salt, now()).run();
        const token = await signJWT({ sub: id, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 }, env.JWT_SECRET);
        return json({ token, user: { id, email, name: (body.name || '').trim() } });
      }
      if (path === '/api/auth/login' && m === 'POST') {
        const email = (body.email || '').trim().toLowerCase();
        const u = await env.DB.prepare('SELECT * FROM users WHERE email=?').bind(email).first();
        if (!u) return json({ error: 'بيانات الدخول غير صحيحة' }, 401);
        const h = await hashPass(body.password || '', u.salt);
        if (h !== u.pass_hash) return json({ error: 'بيانات الدخول غير صحيحة' }, 401);
        const token = await signJWT({ sub: u.id, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 }, env.JWT_SECRET);
        return json({ token, user: { id: u.id, email: u.email, name: u.name } });
      }

      /* ---------------- me / stores ---------------- */
      if (path === '/api/me' && m === 'GET') {
        const u = await getUser(req, env);
        if (!u) return json({ error: 'unauthorized' }, 401);
        const own = await env.DB.prepare('SELECT * FROM stores WHERE owner_id=?').bind(u.id).all();
        const shared = await env.DB.prepare("SELECT s.*, m.role, m.perms FROM members m JOIN stores s ON s.id=m.store_id WHERE m.user_id=? AND m.status='active'").bind(u.id).all();
        return json({ user: u, stores: own.results, shared: shared.results });
      }
      if (path === '/api/stores' && m === 'POST') {
        const u = await getUser(req, env);
        if (!u) return json({ error: 'unauthorized' }, 401);
        const slug = (body.slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
        if (!/^[a-z0-9-]{3,}$/.test(slug)) return json({ error: 'رابط المتجر غير صحيح' }, 400);
        const dupe = await env.DB.prepare('SELECT id FROM stores WHERE slug=?').bind(slug).first();
        if (dupe) return json({ error: 'الرابط مستخدم بالفعل' }, 409);
        const id = uid('str');
        await env.DB.prepare('INSERT INTO stores (id,owner_id,name,slug,theme,color,category,country,cod,shipping,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
          .bind(id, u.id, body.name || 'متجري', slug, body.theme || 'general', body.color || '#5B3DF5', body.category || 'متجر عام', body.country || 'مصر', 1, 45, now()).run();
        await env.DB.prepare("INSERT OR IGNORE INTO addons (store_id,key,enabled,config) VALUES (?,'landing_import',1,'{}'),(?,'easy_catalog',1,'{}'),(?,'upsell',1,'{}'),(?,'managers',1,'{}')").bind(id, id, id, id).run();
        const st = await env.DB.prepare('SELECT * FROM stores WHERE id=?').bind(id).first();
        return json({ store: st });
      }

      /* ---------------- store-scoped ---------------- */
      let mm = path.match(/^\/api\/stores\/([^/]+)(\/.*)?$/);
      if (mm) {
        const u = await getUser(req, env);
        if (!u) return json({ error: 'unauthorized' }, 401);
        const acc = await storeAccess(env, u, mm[1]);
        if (!acc) return json({ error: 'forbidden' }, 403);
        const sub = mm[2] || '';

        if (sub === '' && m === 'GET') return json({ store: acc.store, role: acc.role, perms: acc.perms });
        if (sub === '' && m === 'PATCH') {
          if (acc.role !== 'owner') return json({ error: 'owner only' }, 403);
          const f = ['name', 'theme', 'color', 'shipping', 'cod', 'category'].filter(k => body[k] !== undefined);
          if (f.length) await env.DB.prepare('UPDATE stores SET ' + f.map(k => k + '=?').join(',') + ' WHERE id=?')
            .bind(...f.map(k => body[k]), mm[1]).run();
          return json({ store: await env.DB.prepare('SELECT * FROM stores WHERE id=?').bind(mm[1]).first() });
        }

        if (sub === '/overview' && m === 'GET') {
          const orders = await env.DB.prepare('SELECT * FROM orders WHERE store_id=? ORDER BY created_at DESC').bind(mm[1]).all();
          const products = await env.DB.prepare('SELECT COUNT(*) AS n FROM products WHERE store_id=?').bind(mm[1]).first();
          const list = orders.results || [];
          const today = new Date(); today.setHours(0, 0, 0, 0);
          const active = list.filter(o => o.status !== 'ملغي');
          return json({
            orders: list, products: products.n,
            kpi: {
              today: list.filter(o => new Date(o.created_at) >= today).length,
              revenue: active.reduce((s, o) => s + o.total, 0),
              aov: active.length ? Math.round(active.reduce((s, o) => s + o.total, 0) / active.length) : 0,
              delivered: list.filter(o => o.status === 'تم التسليم').length,
              count: list.length
            }
          });
        }

        if (sub === '/products' && m === 'GET') {
          const r = await env.DB.prepare('SELECT * FROM products WHERE store_id=? ORDER BY created_at DESC').bind(mm[1]).all();
          return json({ products: r.results });
        }
        if (sub === '/products' && m === 'POST') {
          if (!can(acc, 'products')) return json({ error: 'forbidden' }, 403);
          const id = uid('prd');
          await env.DB.prepare('INSERT INTO products (id,store_id,name,price,old_price,emoji,category,description,stock,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
            .bind(id, mm[1], body.name || 'منتج', Number(body.price) || 0, Number(body.old_price) || 0, body.emoji || '🛍️', body.category || 'متجر عام', body.description || '', Number(body.stock) || 0, now()).run();
          return json({ product: await env.DB.prepare('SELECT * FROM products WHERE id=?').bind(id).first() });
        }
        let pm = sub.match(/^\/products\/([^/]+)$/);
        if (pm) {
          if (!can(acc, 'products')) return json({ error: 'forbidden' }, 403);
          if (m === 'PATCH') {
            const f = ['name', 'price', 'old_price', 'emoji', 'category', 'description', 'stock'].filter(k => body[k] !== undefined);
            if (f.length) await env.DB.prepare('UPDATE products SET ' + f.map(k => k + '=?').join(',') + ' WHERE id=? AND store_id=?')
              .bind(...f.map(k => body[k]), pm[1], mm[1]).run();
            return json({ product: await env.DB.prepare('SELECT * FROM products WHERE id=?').bind(pm[1]).first() });
          }
          if (m === 'DELETE') {
            await env.DB.prepare('DELETE FROM products WHERE id=? AND store_id=?').bind(pm[1], mm[1]).run();
            return json({ deleted: true });
          }
        }

        if (sub === '/orders' && m === 'GET') {
          const r = await env.DB.prepare('SELECT * FROM orders WHERE store_id=? ORDER BY created_at DESC').bind(mm[1]).all();
          return json({ orders: r.results });
        }
        let om = sub.match(/^\/orders\/([^/]+)$/);
        if (om && m === 'PATCH') {
          if (!can(acc, 'orders')) return json({ error: 'forbidden' }, 403);
          await env.DB.prepare('UPDATE orders SET status=? WHERE id=? AND store_id=?').bind(body.status, om[1], mm[1]).run();
          return json({ ok: true });
        }
        if (om && m === 'DELETE') {
          if (!can(acc, 'orders')) return json({ error: 'forbidden' }, 403);
          await env.DB.prepare('DELETE FROM orders WHERE id=? AND store_id=?').bind(om[1], mm[1]).run();
          return json({ deleted: true });
        }

        if (sub === '/coupons' && m === 'GET') {
          const r = await env.DB.prepare('SELECT * FROM coupons WHERE store_id=?').bind(mm[1]).all();
          return json({ coupons: r.results });
        }
        if (sub === '/coupons' && m === 'POST') {
          if (!can(acc, 'marketing')) return json({ error: 'forbidden' }, 403);
          await env.DB.prepare('INSERT INTO coupons (id,store_id,code,type,value,created_at) VALUES (?,?,?,?,?,?)')
            .bind(uid('cpn'), mm[1], (body.code || '').toUpperCase(), body.type || 'percent', Number(body.value) || 10, now()).run();
          return json({ ok: true });
        }

        /* ----- add-ons ----- */
        if (sub === '/addons' && m === 'GET') {
          const r = await env.DB.prepare('SELECT * FROM addons WHERE store_id=?').bind(mm[1]).all();
          return json({ addons: r.results });
        }
        let am = sub.match(/^\/addons\/([^/]+)$/);
        if (am && m === 'PATCH') {
          if (acc.role !== 'owner') return json({ error: 'owner only' }, 403);
          await env.DB.prepare('INSERT INTO addons (store_id,key,enabled,config) VALUES (?,?,?,?) ON CONFLICT(store_id,key) DO UPDATE SET enabled=excluded.enabled, config=excluded.config')
            .bind(mm[1], am[1], body.enabled ? 1 : 0, JSON.stringify(body.config || {})).run();
          return json({ ok: true });
        }

        // Easy Catalog: bulk import products from a pasted list / JSON feed
        if (sub === '/catalog/import' && m === 'POST') {
          if (!can(acc, 'products')) return json({ error: 'forbidden' }, 403);
          const items = Array.isArray(body.items) ? body.items : [];
          if (!items.length) return json({ error: 'لا توجد منتجات للاستيراد' }, 400);
          let added = 0;
          for (const it of items.slice(0, 200)) {
            if (!it || !it.name) continue;
            await env.DB.prepare('INSERT INTO products (id,store_id,name,price,old_price,emoji,category,description,stock,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
              .bind(uid('prd'), mm[1], String(it.name).slice(0, 120), Number(it.price) || 0, Number(it.old_price) || 0, it.emoji || '📦', it.category || 'متجر عام', it.description || '', Number(it.stock) || 50, now()).run();
            added++;
          }
          const src = uid('cat');
          await env.DB.prepare('INSERT INTO catalog_sources (id,store_id,name,url,items_count,last_sync,created_at) VALUES (?,?,?,?,?,?,?)')
            .bind(src, mm[1], body.name || 'استيراد كتالوج', body.url || '', added, now(), now()).run();
          return json({ imported: added });
        }
        if (sub === '/catalog/sources' && m === 'GET') {
          const r = await env.DB.prepare('SELECT * FROM catalog_sources WHERE store_id=? ORDER BY created_at DESC').bind(mm[1]).all();
          return json({ sources: r.results });
        }

        // Landing page import (HTML/URL → landing page + optional product)
        if (sub === '/landing/import' && m === 'POST') {
          if (!can(acc, 'pages')) return json({ error: 'forbidden' }, 403);
          const id = uid('lnd');
          await env.DB.prepare('INSERT INTO landing_pages (id,store_id,title,sub,price,html,source,created_at) VALUES (?,?,?,?,?,?,?,?)')
            .bind(id, mm[1], body.title || 'صفحة هبوط', body.sub || '', Number(body.price) || 0, (body.html || '').slice(0, 20000), body.source || 'paste', now()).run();
          if (body.create_product !== false) {
            await env.DB.prepare('INSERT INTO products (id,store_id,name,price,old_price,emoji,category,description,stock,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
              .bind(uid('prd'), mm[1], body.title || 'منتج', Number(body.price) || 0, 0, '🚀', body.category || 'متجر عام', (body.sub || '').slice(0, 200), 50, now()).run();
          }
          return json({ id });
        }
        if (sub === '/landing' && m === 'GET') {
          const r = await env.DB.prepare('SELECT id,title,sub,price,source,created_at FROM landing_pages WHERE store_id=? ORDER BY created_at DESC').bind(mm[1]).all();
          return json({ pages: r.results });
        }

        // Upsell engine
        if (sub === '/upsells' && m === 'GET') {
          const r = await env.DB.prepare('SELECT * FROM upsells WHERE store_id=? ORDER BY created_at DESC').bind(mm[1]).all();
          return json({ upsells: r.results });
        }
        if (sub === '/upsells' && m === 'POST') {
          if (!can(acc, 'marketing')) return json({ error: 'forbidden' }, 403);
          await env.DB.prepare('INSERT INTO upsells (id,store_id,name,trigger_product,offer_product,kind,config,active,created_at) VALUES (?,?,?,?,?,?,?,?,?)')
            .bind(uid('ups'), mm[1], body.name || 'عرض إضافي', body.trigger_product || '', body.offer_product || '', body.kind || 'cross_sell', JSON.stringify(body.config || {}), body.active === false ? 0 : 1, now()).run();
          return json({ ok: true });
        }
        let um = sub.match(/^\/upsells\/([^/]+)$/);
        if (um && m === 'DELETE') {
          await env.DB.prepare('DELETE FROM upsells WHERE id=? AND store_id=?').bind(um[1], mm[1]).run();
          return json({ deleted: true });
        }

        // Store managers (team + scoped permissions)
        if (sub === '/managers' && m === 'GET') {
          const r = await env.DB.prepare('SELECT id,email,role,perms,status,created_at FROM members WHERE store_id=?').bind(mm[1]).all();
          return json({ managers: r.results });
        }
        if (sub === '/managers' && m === 'POST') {
          if (acc.role !== 'owner') return json({ error: 'owner only' }, 403);
          const email = (body.email || '').trim().toLowerCase();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'بريد غير صحيح' }, 400);
          const target = await env.DB.prepare('SELECT id FROM users WHERE email=?').bind(email).first();
          await env.DB.prepare('INSERT INTO members (id,store_id,user_id,email,role,perms,status,created_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(store_id,email) DO UPDATE SET perms=excluded.perms, role=excluded.role, user_id=excluded.user_id')
            .bind(uid('mem'), mm[1], target ? target.id : null, email, body.role || 'manager', JSON.stringify(body.perms || { orders: true, products: true }), 'active', now()).run();
          return json({ ok: true, invited: email, linked: !!target });
        }
        let dm = sub.match(/^\/managers\/([^/]+)$/);
        if (dm && m === 'DELETE') {
          if (acc.role !== 'owner') return json({ error: 'owner only' }, 403);
          await env.DB.prepare('DELETE FROM members WHERE id=? AND store_id=?').bind(dm[1], mm[1]).run();
          return json({ deleted: true });
        }
        return json({ error: 'not found' }, 404);
      }

      /* ---------------- public storefront ---------------- */
      let pub = path.match(/^\/api\/public\/([^/]+)(\/.*)?$/);
      if (pub) {
        const st = await env.DB.prepare('SELECT * FROM stores WHERE slug=?').bind(pub[1]).first();
        if (!st) return json({ error: 'store not found' }, 404);
        const sub = pub[2] || '';
        if (sub === '' && m === 'GET') {
          const p = await env.DB.prepare('SELECT * FROM products WHERE store_id=? ORDER BY created_at DESC').bind(st.id).all();
          const up = await env.DB.prepare('SELECT * FROM upsells WHERE store_id=? AND active=1').bind(st.id).all();
          return json({ store: { name: st.name, slug: st.slug, theme: st.theme, color: st.color, cod: st.cod, shipping: st.shipping }, products: p.results, upsells: up.results });
        }
        if (sub === '/orders' && m === 'POST') {
          const items = Array.isArray(body.items) ? body.items : [];
          if (!items.length) return json({ error: 'السلة فاضية' }, 400);
          if (!/^01[0-9]{9}$/.test(String(body.phone || '').replace(/\s|-/g, ''))) return json({ error: 'رقم موبايل غير صحيح' }, 400);
          let subtotal = 0;
          const lines = [];
          for (const it of items) {
            const p = await env.DB.prepare('SELECT * FROM products WHERE id=? AND store_id=?').bind(it.id, st.id).first();
            if (!p) continue;
            const qty = Math.max(1, Math.min(20, Number(it.qty) || 1));
            subtotal += p.price * qty;
            lines.push({ id: p.id, name: p.name, price: p.price, qty });
          }
          if (!lines.length) return json({ error: 'منتجات غير متاحة' }, 400);
          let discount = 0;
          if (body.coupon) {
            const c = await env.DB.prepare('SELECT * FROM coupons WHERE store_id=? AND code=?').bind(st.id, String(body.coupon).toUpperCase()).first();
            discount = discountFor(c, subtotal);
          }
          // upsell: buy X get Y free / percent off the offer product
          const ups = await env.DB.prepare('SELECT * FROM upsells WHERE store_id=? AND active=1').bind(st.id).all();
          for (const u of ups.results || []) {
            let cfg = {}; try { cfg = JSON.parse(u.config || '{}'); } catch (e) {}
            const has = lines.find(l => l.id === u.trigger_product);
            if (!has) continue;
            const off = lines.find(l => l.id === u.offer_product);
            if (u.kind === 'free_item' && off) { discount += off.price; }
            else if (u.kind === 'percent_off' && cfg.percent) { discount += Math.round(subtotal * Number(cfg.percent) / 100); }
          }
          const shipping = st.cod ? (st.shipping || 45) : 0;
          const total = Math.max(0, subtotal + shipping - discount);
          const last = await env.DB.prepare('SELECT MAX(code) AS c FROM orders WHERE store_id=?').bind(st.id).first();
          const code = (last && last.c ? last.c : 4000) + 1;
          const id = uid('ord');
          await env.DB.prepare('INSERT INTO orders (id,store_id,code,customer,phone,city,address,notes,items,subtotal,shipping,discount,total,status,source,acceptance,payment,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
            .bind(id, st.id, code, String(body.customer || '').slice(0, 80), String(body.phone), String(body.city || ''), String(body.address || ''), String(body.notes || ''), JSON.stringify(lines), subtotal, shipping, discount, total, 'جديد', body.source || 'المتجر', 70 + Math.floor(Math.random() * 25), 'الدفع عند الاستلام', now()).run();
          return json({ order: { id, code, subtotal, shipping, discount, total } });
        }
        return json({ error: 'not found' }, 404);
      }

      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: 'server error', detail: String(e && e.message || e) }, 500);
    }
  }
};
