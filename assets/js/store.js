/* Dokkan storefront — reads the public API (products, upsells) and posts real orders. */
(function () {
  'use strict';
  var api = window.DK_API;
  var slug = new URLSearchParams(location.search).get('store') || localStorage.getItem('dokkan.lastSlug') || 'smoke-store';
  var data = { store: null, products: [], upsells: [] };
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem('dokkan.cart') || '[]'); } catch (e) { cart = []; }
  var filter = 'الكل', search = '', coupon = '';

  function saveCart() { localStorage.setItem('dokkan.cart', JSON.stringify(cart)); renderCart(); }
  function cartCount() { return cart.reduce(function (s, l) { return s + l.qty; }, 0); }
  function cartTotal() { return cart.reduce(function (s, l) { return s + l.price * l.qty; }, 0); }
  var ship = 45;

  function paint() {
    var st = data.store || { name: 'متجر دكّان', slug: slug, color: '#5B3DF5', theme: 'general' };
    var t = DK.themeById(st.theme);
    document.documentElement.style.setProperty('--brand', st.color || '#5B3DF5');
    document.documentElement.style.setProperty('--brand-2', t.g[1]);
    document.getElementById('shopName').textContent = st.name;
    document.getElementById('shopSlug').textContent = st.slug + '.dokkan.store';
    document.getElementById('shopLogo').textContent = (st.name || 'د').trim().charAt(0);
    document.getElementById('shopHeroTitle').textContent = 'أهلًا بك في ' + st.name;
    ship = Number(st.shipping) || 45;
  }

  function card(p) {
    var off = p.old_price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
    return '<article class="prod"><a class="ph" href="product.html?store=' + encodeURIComponent(slug) + '&id=' + encodeURIComponent(p.id) + '" style="background:linear-gradient(135deg,' + DK.themeById((data.store || {}).theme).g[0] + '22,' + DK.themeById((data.store || {}).theme).g[1] + '33)">' + DK.esc(p.emoji || '🛍️') +
      (off ? '<span class="tag warn" style="position:absolute;top:10px;inset-inline-start:10px">خصم ' + off + '%</span>' : '') + '</a>' +
      '<div class="info"><h3><a href="product.html?store=' + encodeURIComponent(slug) + '&id=' + encodeURIComponent(p.id) + '">' + DK.esc(p.name) + '</a></h3>' +
      '<div class="price">' + DK.money(p.price) + (p.old_price ? '<s>' + DK.money(p.old_price) + '</s>' : '') + '</div>' +
      '<button class="btn btn-primary btn-sm" data-add="' + p.id + '">أضف للسلة</button></div></article>';
  }

  function renderCatalog() {
    var grid = document.getElementById('prodGrid'); if (!grid) return;
    var list = data.products.filter(function (p) {
      return (filter === 'الكل' || p.category === filter) && (!search || (p.name || '').indexOf(search) > -1);
    });
    grid.innerHTML = list.length ? list.map(card).join('') : '<div class="empty">مفيش منتجات في المتجر ده.</div>';
    document.getElementById('prodCount').textContent = list.length + ' منتج';
    var chips = ['الكل'];
    data.products.forEach(function (p) { if (chips.indexOf(p.category) === -1 && p.category) chips.push(p.category); });
    document.getElementById('chips').innerHTML = chips.map(function (c) {
      return '<button class="chip' + (c === filter ? ' active' : '') + '" data-cat="' + DK.esc(c) + '">' + DK.esc(c) + '</button>';
    }).join('');
  }

  function renderCart() {
    var badge = document.getElementById('cartCount');
    if (badge) { badge.textContent = cartCount(); badge.classList.toggle('hide', cartCount() === 0); }
    var box = document.getElementById('cartItems'); if (!box) return;
    box.innerHTML = cart.length ? cart.map(function (l) {
      return '<div class="cart-line"><div class="ph">' + DK.esc(l.emoji || '🛍️') + '</div><div style="flex:1"><b style="font-size:14px">' + DK.esc(l.name) + '</b><div class="small muted">' + DK.money(l.price) + '</div></div>' +
        '<div class="qty"><button data-dec="' + l.id + '">−</button><span>' + l.qty + '</span><button data-inc="' + l.id + '">+</button></div></div>';
    }).join('') : '<div class="empty">السلة فاضية.</div>';
    document.getElementById('cartSubtotal').textContent = DK.money(cartTotal());
    document.getElementById('cartShipping').textContent = DK.money(cart.length ? ship : 0);
    document.getElementById('cartTotal').textContent = DK.money(cart.length ? cartTotal() + ship : 0);
    var go = document.getElementById('toCheckout'); if (go) go.disabled = !cart.length;
  }

  function addToCart(id) {
    var p = data.products.filter(function (x) { return x.id === id; })[0]; if (!p) return;
    var line = cart.filter(function (l) { return l.id === id; })[0];
    if (line) line.qty++; else cart.push({ id: p.id, name: p.name, price: p.price, emoji: p.emoji, qty: 1 });
    saveCart(); openCart(); DK.toast('اتضاف للسلة');
  }

  function openCart() { document.getElementById('cartDrawer').classList.add('open'); document.getElementById('overlay').classList.add('show'); }
  function closeCart() { document.getElementById('cartDrawer').classList.remove('open'); document.getElementById('overlay').classList.remove('show'); }

  function openCheckout() {
    if (!cart.length) return; closeCart();
    document.getElementById('checkoutModal').classList.add('open');
    document.getElementById('coSummary').innerHTML =
      '<div class="kv"><span>القطع</span><b>' + cartCount() + '</b></div>' +
      '<div class="kv"><span>الإجمالي</span><b>' + DK.money(cartTotal()) + '</b></div>' +
      '<div class="kv"><span>الشحن</span><b>' + DK.money(ship) + '</b></div>' +
      '<div class="kv"><span>المطلوب (قبل الخصم)</span><b>' + DK.money(cartTotal() + ship) + '</b></div>';
  }

  function placeOrder(e) {
    e.preventDefault();
    var name = document.getElementById('coName'), phone = document.getElementById('coPhone'),
      city = document.getElementById('coCity'), addr = document.getElementById('coAddress');
    var ok = true;
    function chk(el, good) { el.closest('.field').classList.toggle('invalid', !good); if (!good) ok = false; }
    chk(name, name.value.trim().length >= 3);
    chk(phone, /^01[0-9]{9}$/.test(phone.value.replace(/\s|-/g, '')));
    chk(city, city.value.trim().length >= 2);
    chk(addr, addr.value.trim().length >= 8);
    if (!ok) { DK.toast('راجع الحقول'); return; }
    var btn = document.querySelector('#checkoutForm button[type=submit]');
    if (btn) { btn.disabled = true; btn.textContent = 'جاري إنشاء الطلب…'; }
    api.placeOrder(slug, {
      customer: name.value.trim(), phone: phone.value.trim(), city: city.value.trim(), address: addr.value.trim(),
      notes: (document.getElementById('coNotes') || {}).value || '',
      coupon: (document.getElementById('couponInput') || {}).value || '',
      items: cart.map(function (l) { return { id: l.id, qty: l.qty }; })
    }).then(function (r) {
      cart = []; saveCart();
      document.getElementById('checkoutModal').classList.remove('open');
      document.getElementById('successBox').classList.add('open');
      document.getElementById('successCode').textContent = '#' + r.order.code;
      document.getElementById('successTotal').textContent = DK.money(r.order.total);
      if (btn) { btn.disabled = false; btn.textContent = 'تأكيد الطلب · الدفع عند الاستلام'; }
    }).catch(function (err) {
      if (btn) { btn.disabled = false; btn.textContent = 'تأكيد الطلب · الدفع عند الاستلام'; }
      DK.toast(err.message || 'حصل خطأ');
    });
  }

  function init() {
    if (!api || !api.enabled()) { document.getElementById('prodGrid').innerHTML = '<div class="empty">الـAPI مش متظبط</div>'; return; }
    localStorage.setItem('dokkan.lastSlug', slug);
    api.publicStore(slug).then(function (d) {
      data = d; paint(); renderCatalog(); renderCart();
    }).catch(function (e) {
      document.getElementById('prodGrid').innerHTML = '<div class="empty">المتجر «' + DK.esc(slug) + '» مش موجود.</div>';
    });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-add],[data-cat],[data-inc],[data-dec]');
      if (!t) return;
      if (t.hasAttribute('data-add')) addToCart(t.getAttribute('data-add'));
      else if (t.hasAttribute('data-cat')) { filter = t.getAttribute('data-cat'); renderCatalog(); }
      else if (t.hasAttribute('data-inc')) { var l = cart.filter(function (x) { return x.id === t.getAttribute('data-inc'); })[0]; if (l) { l.qty++; saveCart(); } }
      else if (t.hasAttribute('data-dec')) { var id = t.getAttribute('data-dec'); var l2 = cart.filter(function (x) { return x.id === id; })[0]; if (l2) { l2.qty--; if (l2.qty <= 0) cart = cart.filter(function (x) { return x.id !== id; }); saveCart(); } }
    });
    var s = document.getElementById('shopSearch'); if (s) s.addEventListener('input', function () { search = s.value.trim(); renderCatalog(); });
    ['openCart'].forEach(function (id) { var b = document.getElementById(id); if (b) b.addEventListener('click', openCart); });
    ['closeCart', 'overlay'].forEach(function (id) { var b = document.getElementById(id); if (b) b.addEventListener('click', closeCart); });
    var go = document.getElementById('toCheckout'); if (go) go.addEventListener('click', openCheckout);
    var cf = document.getElementById('checkoutForm'); if (cf) cf.addEventListener('submit', placeOrder);
    var x = document.getElementById('closeCheckout'); if (x) x.addEventListener('click', function () { document.getElementById('checkoutModal').classList.remove('open'); });
    var sx = document.getElementById('closeSuccess'); if (sx) sx.addEventListener('click', function () { document.getElementById('successBox').classList.remove('open'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
