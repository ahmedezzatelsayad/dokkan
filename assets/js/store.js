/* Dokkan — storefront: catalog, cart, checkout (writes real orders into the store data) */
(function () {
  'use strict';
  var d = DK.load();
  var CART_KEY = 'dokkan.cart';
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch (e) { cart = []; }

  function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); renderCart(); }

  function paint() {
    var t = DK.themeById(d.store.theme);
    var c = d.store.color || '#5B3DF5';
    document.documentElement.style.setProperty('--brand', c);
    document.documentElement.style.setProperty('--brand-2', t.g[1]);
    document.documentElement.style.setProperty('--brand-soft', hexA(c, .12));
    var n = document.getElementById('shopName');
    if (n) n.textContent = d.store.name;
    var s = document.getElementById('shopSlug');
    if (s) s.textContent = d.store.slug + '.dokkan.store';
    var l = document.getElementById('shopLogo');
    if (l) l.textContent = (d.store.name || 'د').trim().charAt(0);
    var hero = document.getElementById('shopHeroTitle');
    if (hero) hero.textContent = 'أهلًا بك في ' + d.store.name;
  }
  function hexA(hex, a) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  /* ---------- catalog ---------- */
  var filter = 'الكل';
  var search = '';

  function productCard(p) {
    var off = p.old && p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
    return '<article class="prod">' +
      '<a class="ph" href="product.html?id=' + encodeURIComponent(p.id) + '" style="background:linear-gradient(135deg,' + DK.themeById(d.store.theme).g[0] + '22,' + DK.themeById(d.store.theme).g[1] + '33)">' + p.emoji +
      (off ? '<span class="tag warn" style="position:absolute;top:10px;inset-inline-start:10px">خصم ' + off + '%</span>' : '') + '</a>' +
      '<div class="info">' +
      '<h3><a href="product.html?id=' + encodeURIComponent(p.id) + '">' + DK.esc(p.name) + '</a></h3>' +
      '<div class="price">' + DK.money(p.price) + (p.old ? '<s>' + DK.money(p.old) + '</s>' : '') + '</div>' +
      '<button class="btn btn-primary btn-sm" data-add="' + p.id + '">أضف للسلة</button>' +
      '</div></article>';
  }

  function renderCatalog() {
    var grid = document.getElementById('prodGrid');
    if (!grid) return;
    var list = d.products.filter(function (p) {
      var okCat = filter === 'الكل' || p.cat === filter;
      var okQ = !search || p.name.indexOf(search) > -1 || (p.cat || '').indexOf(search) > -1;
      return okCat && okQ;
    });
    grid.innerHTML = list.length ? list.map(productCard).join('') : '<div class="empty">مفيش منتجات مطابقة للبحث.</div>';
    var cnt = document.getElementById('prodCount');
    if (cnt) cnt.textContent = list.length + ' منتج';
  }

  function renderChips() {
    var box = document.getElementById('chips');
    if (!box) return;
    var cats = ['الكل'];
    d.products.forEach(function (p) { if (cats.indexOf(p.cat) === -1) cats.push(p.cat); });
    box.innerHTML = cats.map(function (c) {
      return '<button class="chip' + (c === filter ? ' active' : '') + '" data-cat="' + DK.esc(c) + '">' + DK.esc(c) + '</button>';
    }).join('');
  }

  /* ---------- cart ---------- */
  function cartCount() { return cart.reduce(function (s, l) { return s + l.qty; }, 0); }
  function cartTotal() { return cart.reduce(function (s, l) { return s + l.price * l.qty; }, 0); }

  function renderCart() {
    var badge = document.getElementById('cartCount');
    if (badge) { badge.textContent = cartCount(); badge.classList.toggle('hide', cartCount() === 0); }
    var box = document.getElementById('cartItems');
    if (!box) return;
    if (!cart.length) { box.innerHTML = '<div class="empty">السلة فاضية.<br><span class="small">ضيف منتجات من المتجر وابدأ البيع.</span></div>'; }
    else {
      box.innerHTML = cart.map(function (l) {
        return '<div class="cart-line"><div class="ph">' + l.emoji + '</div>' +
          '<div style="flex:1"><b style="font-size:14px">' + DK.esc(l.name) + '</b><div class="small muted">' + DK.money(l.price) + '</div></div>' +
          '<div class="qty"><button data-dec="' + l.id + '">−</button><span>' + l.qty + '</span><button data-inc="' + l.id + '">+</button></div></div>';
      }).join('');
    }
    var sub = document.getElementById('cartSubtotal');
    if (sub) sub.textContent = DK.money(cartTotal());
    var shp = document.getElementById('cartShipping');
    if (shp) shp.textContent = cart.length ? DK.money(d.store.cod ? 45 : 0) : DK.money(0);
    var tot = document.getElementById('cartTotal');
    if (tot) tot.textContent = DK.money(cart.length ? cartTotal() + 45 : 0);
    var go = document.getElementById('toCheckout');
    if (go) go.disabled = cart.length === 0;
  }

  function addToCart(id, qty) {
    var p = d.products.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var line = cart.filter(function (l) { return l.id === id; })[0];
    if (line) line.qty += (qty || 1);
    else cart.push({ id: p.id, name: p.name, price: p.price, emoji: p.emoji, qty: qty || 1 });
    saveCart(); openCart(); DK.toast('تمت إضافة «' + p.name + '» للسلة');
  }

  function openCart() { document.getElementById('cartDrawer').classList.add('open'); document.getElementById('overlay').classList.add('show'); }
  function closeCart() { document.getElementById('cartDrawer').classList.remove('open'); document.getElementById('overlay').classList.remove('show'); }

  /* ---------- checkout ---------- */
  var coupon = null;
  function discount() {
    if (!coupon) return 0;
    var t = cartTotal();
    return coupon.type === 'percent' ? Math.round(t * coupon.value / 100) : Math.min(coupon.value, t);
  }

  function openCheckout() {
    if (!cart.length) return;
    closeCart();
    document.getElementById('checkoutModal').classList.add('open');
    var sum = document.getElementById('coSummary');
    sum.innerHTML = '<div class="kv"><span>عدد القطع</span><b>' + cartCount() + '</b></div>' +
      '<div class="kv"><span>الإجمالي قبل الخصم</span><b>' + DK.money(cartTotal()) + '</b></div>' +
      '<div class="kv"><span>الشحن</span><b>' + DK.money(45) + '</b></div>' +
      '<div class="kv"><span>الخصم</span><b>' + (discount() ? '− ' + DK.money(discount()) : '—') + '</b></div>' +
      '<div class="kv"><span><b>المطلوب</b></span><b style="color:var(--brand)">' + DK.money(cartTotal() + 45 - discount()) + '</b></div>';
  }

  function applyCoupon() {
    var code = (document.getElementById('couponInput').value || '').trim().toUpperCase();
    if (!code) return;
    var found = (d.coupons || []).filter(function (c) { return c.code === code; })[0];
    if (!found) { DK.toast('كود الخصم غير صحيح'); return; }
    coupon = found;
    DK.toast('تم تطبيق كود ' + code + ' — خصم ' + (found.type === 'percent' ? found.value + '%' : DK.money(found.value)));
    openCheckout();
  }

  function validate(form) {
    var ok = true;
    var checks = [
      ['coName', function (v) { return v.trim().length >= 3; }],
      ['coPhone', function (v) { return /^01[0-9]{9}$/.test(v.replace(/\s|-/g, '')); }],
      ['coCity', function (v) { return v.trim().length >= 2; }],
      ['coAddress', function (v) { return v.trim().length >= 8; }]
    ];
    checks.forEach(function (c) {
      var el = document.getElementById(c[0]);
      var field = el.closest('.field');
      var good = c[1](el.value || '');
      field.classList.toggle('invalid', !good);
      if (!good) ok = false;
    });
    return ok;
  }

  function placeOrder(e) {
    e.preventDefault();
    if (!validate()) { DK.toast('راجع الحقول المطلوبة'); return; }
    var code = 4000 + (d.orders.length + 1);
    var order = {
      id: 'o' + Date.now(),
      code: code,
      customer: document.getElementById('coName').value.trim(),
      phone: document.getElementById('coPhone').value.trim(),
      city: document.getElementById('coCity').value.trim(),
      address: document.getElementById('coAddress').value.trim(),
      notes: (document.getElementById('coNotes') || {}).value || '',
      items: cart.map(function (l) { return { id: l.id, name: l.name, price: l.price, qty: l.qty }; }),
      total: cartTotal() + 45 - discount(),
      shipping: 45,
      status: 'جديد',
      date: new Date().toISOString(),
      source: 'المتجر',
      acceptance: 72 + Math.floor(Math.random() * 20),
      payment: d.store.cod ? 'الدفع عند الاستلام' : 'بطاقة'
    };
    d.orders.unshift(order);
    DK.save(d);
    cart = []; saveCart(); coupon = null;
    document.getElementById('checkoutModal').classList.remove('open');
    document.getElementById('successBox').classList.add('open');
    document.getElementById('successCode').textContent = '#' + code;
    document.getElementById('successTotal').textContent = DK.money(order.total);
    renderCatalog();
  }

  /* ---------- product page ---------- */
  function renderProduct() {
    var box = document.getElementById('productBox');
    if (!box) return;
    var id = new URLSearchParams(location.search).get('id') || d.products[0].id;
    var p = d.products.filter(function (x) { return x.id === id; })[0] || d.products[0];
    document.title = p.name + ' — ' + d.store.name;
    var off = p.old && p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
    box.innerHTML =
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:start" class="pdp">' +
      '<div class="ph" style="height:340px;border-radius:22px;display:grid;place-items:center;font-size:120px;background:linear-gradient(135deg,' + DK.themeById(d.store.theme).g[0] + '22,' + DK.themeById(d.store.theme).g[1] + '44)">' + p.emoji + '</div>' +
      '<div><span class="pill">' + DK.esc(p.cat) + '</span>' +
      '<h1 style="font-size:28px;margin:14px 0 10px">' + DK.esc(p.name) + '</h1>' +
      '<div style="font-size:26px;font-weight:700">' + DK.money(p.price) + (p.old ? ' <s style="font-size:16px;color:var(--muted);font-weight:400">' + DK.money(p.old) + '</s>' : '') + (off ? ' <span class="tag warn">وفّر ' + off + '%</span>' : '') + '</div>' +
      '<p class="muted" style="margin:14px 0">' + DK.esc(p.desc) + '</p>' +
      '<ul style="display:grid;gap:8px;margin:16px 0">' +
      '<li>✓ ' + (d.store.cod ? 'الدفع عند الاستلام متاح' : 'الدفع الإلكتروني متاح') + '</li>' +
      '<li>✓ شحن لكل محافظات مصر خلال 2-4 أيام</li><li>✓ استبدال خلال 14 يوم</li></ul>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-primary" data-add="' + p.id + '">أضف للسلة</button>' +
      '<a class="btn btn-ghost" href="store.html">رجوع للمتجر</a></div></div></div>' +
      '<h2 style="margin:44px 0 14px;font-size:20px">منتجات مشابهة</h2><div class="prod-grid" id="relGrid"></div>';
    var rel = d.products.filter(function (x) { return x.id !== p.id; }).slice(0, 4);
    document.getElementById('relGrid').innerHTML = rel.map(productCard).join('');
  }

  /* ---------- wire up ---------- */
  function init() {
    paint();
    if (document.getElementById('prodGrid')) { renderChips(); renderCatalog(); renderCart(); }
    renderProduct();

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-add],[data-cat],[data-inc],[data-dec]');
      if (!t) return;
      if (t.hasAttribute('data-add')) { addToCart(t.getAttribute('data-add')); }
      else if (t.hasAttribute('data-cat')) { filter = t.getAttribute('data-cat'); renderChips(); renderCatalog(); }
      else if (t.hasAttribute('data-inc')) { var l1 = cart.filter(function (x) { return x.id === t.getAttribute('data-inc'); })[0]; if (l1) { l1.qty++; saveCart(); } }
      else if (t.hasAttribute('data-dec')) {
        var id = t.getAttribute('data-dec');
        var l2 = cart.filter(function (x) { return x.id === id; })[0];
        if (l2) { l2.qty--; if (l2.qty <= 0) cart = cart.filter(function (x) { return x.id !== id; }); saveCart(); }
      }
    });

    var s = document.getElementById('shopSearch');
    if (s) s.addEventListener('input', function () { search = s.value.trim(); renderCatalog(); });
    var oc = document.getElementById('openCart');
    if (oc) oc.addEventListener('click', openCart);
    var cc = document.getElementById('closeCart');
    if (cc) cc.addEventListener('click', closeCart);
    var ov = document.getElementById('overlay');
    if (ov) ov.addEventListener('click', closeCart);
    var go = document.getElementById('toCheckout');
    if (go) go.addEventListener('click', openCheckout);
    var ac = document.getElementById('applyCoupon');
    if (ac) ac.addEventListener('click', applyCoupon);
    var coForm = document.getElementById('checkoutForm');
    if (coForm) coForm.addEventListener('submit', placeOrder);
    var x = document.getElementById('closeCheckout');
    if (x) x.addEventListener('click', function () { document.getElementById('checkoutModal').classList.remove('open'); });
    var sx = document.getElementById('closeSuccess');
    if (sx) sx.addEventListener('click', function () { document.getElementById('successBox').classList.remove('open'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
