/* Dokkan — store dashboard (real CRUD over the same localStorage data as the storefront) */
(function () {
  'use strict';
  var d = DK.load();
  var view = 'overview';
  var orderFilter = 'الكل', orderQuery = '', prodQuery = '';

  function el(id) { return document.getElementById(id); }
  function statuses() { return ['جديد', 'تم الشحن', 'تم التسليم', 'ملغي']; }

  /* ---------- metrics ---------- */
  function metrics() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var todayOrders = d.orders.filter(function (o) { return new Date(o.date) >= today; });
    var revenue = d.orders.filter(function (o) { return o.status !== 'ملغي'; }).reduce(function (s, o) { return s + o.total; }, 0);
    var delivered = d.orders.filter(function (o) { return o.status === 'تم التسليم'; }).length;
    var active = d.orders.filter(function (o) { return o.status !== 'ملغي'; }).length;
    return {
      today: todayOrders.length,
      todayValue: todayOrders.reduce(function (s, o) { return s + o.total; }, 0),
      revenue: revenue,
      aov: active ? Math.round(revenue / active) : 0,
      deliveryRate: active ? Math.round(delivered / active * 100) : 0,
      newCount: d.orders.filter(function (o) { return o.status === 'جديد'; }).length
    };
  }

  function last7() {
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var day = new Date(); day.setHours(0, 0, 0, 0); day.setDate(day.getDate() - i);
      var next = new Date(day.getTime() + 86400000);
      var list = d.orders.filter(function (o) { var t = new Date(o.date); return t >= day && t < next; });
      out.push({ label: day.toLocaleDateString('ar-EG', { weekday: 'short' }), count: list.length, value: list.reduce(function (s, o) { return s + o.total; }, 0) });
    }
    return out;
  }

  /* ---------- views ---------- */
  function overview() {
    var m = metrics(), days = last7();
    var max = Math.max.apply(null, days.map(function (x) { return x.count; }).concat([1]));
    var bars = days.map(function (x) {
      return '<div class="bar" style="height:' + Math.max(6, Math.round(x.count / max * 150)) + 'px" title="' + x.count + ' طلب"><span>' + x.label + '</span></div>';
    }).join('');
    var recent = d.orders.slice(0, 6).map(orderRow).join('');
    var top = {};
    d.orders.forEach(function (o) { o.items.forEach(function (it) { top[it.name] = (top[it.name] || 0) + it.qty; }); });
    var topList = Object.keys(top).sort(function (a, b) { return top[b] - top[a]; }).slice(0, 5);
    return '' +
      '<div class="kpis">' +
      kpi('طلبات اليوم', m.today, '+' + DK.money(m.todayValue) + ' النهاردة', 'up') +
      kpi('إجمالي المبيعات', DK.money(m.revenue), 'بدون الطلبات الملغية', 'up') +
      kpi('متوسط الطلب', DK.money(m.aov), 'لكل طلب مؤكد', 'up') +
      kpi('نسبة التسليم', m.deliveryRate + '%', 'من إجمالي الطلبات', m.deliveryRate >= 50 ? 'up' : 'down') +
      '</div>' +
      '<div class="panel"><div class="panel-head"><h3>الطلبات آخر 7 أيام</h3><div class="spacer"></div><span class="small muted">' + days.reduce(function (s, x) { return s + x.count; }, 0) + ' طلب</span></div>' +
      '<div class="panel-body"><div class="chart">' + bars + '</div><div style="height:26px"></div></div></div>' +
      '<div class="panel"><div class="panel-head"><h3>أحدث الطلبات</h3><div class="spacer"></div><button class="btn btn-ghost btn-sm" data-view="orders">كل الطلبات</button></div>' +
      '<table class="tbl"><thead><tr><th>الطلب</th><th>العميل</th><th>المدينة</th><th>الإجمالي</th><th>الحالة</th></tr></thead><tbody>' + recent + '</tbody></table></div>' +
      '<div class="panel"><div class="panel-head"><h3>الأكثر مبيعًا</h3></div><div class="panel-body">' +
      (topList.length ? topList.map(function (n) { return '<div class="kv"><span>' + DK.esc(n) + '</span><b>' + top[n] + ' قطعة</b></div>'; }).join('') : '<div class="empty">لسه مفيش مبيعات.</div>') +
      '</div></div>';
  }

  function kpi(label, value, sub, dir) {
    return '<div class="kpi"><span>' + label + '</span><b>' + value + '</b><i class="' + dir + '">' + sub + '</i></div>';
  }

  function orderRow(o) {
    return '<tr><td><b>#' + o.code + '</b><div class="small muted">' + DK.fmtDate(o.date) + '</div></td>' +
      '<td>' + DK.esc(o.customer) + '<div class="small muted">' + DK.esc(o.phone) + '</div></td>' +
      '<td>' + DK.esc(o.city) + '</td><td><b>' + DK.money(o.total) + '</b></td>' +
      '<td><span class="status ' + DK.statusClass(o.status) + '">' + o.status + '</span></td></tr>';
  }

  function orders() {
    var list = d.orders.filter(function (o) {
      var okS = orderFilter === 'الكل' || o.status === orderFilter;
      var q = orderQuery.trim();
      var okQ = !q || String(o.code).indexOf(q) > -1 || o.customer.indexOf(q) > -1 || o.phone.indexOf(q) > -1;
      return okS && okQ;
    });
    var rows = list.map(function (o) {
      var opts = statuses().map(function (s) { return '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>'; }).join('');
      return '<tr><td><b>#' + o.code + '</b><div class="small muted">' + DK.fmtDate(o.date) + '</div></td>' +
        '<td>' + DK.esc(o.customer) + '<div class="small muted">' + DK.esc(o.phone) + '</div></td>' +
        '<td>' + DK.esc(o.city) + '<div class="small muted">' + o.items.map(function (i) { return DK.esc(i.name) + ' ×' + i.qty; }).join('، ') + '</div></td>' +
        '<td><b>' + DK.money(o.total) + '</b><div class="small muted">' + (o.payment || 'الدفع عند الاستلام') + '</div></td>' +
        '<td><span class="status ' + DK.statusClass(o.status) + '">' + o.status + '</span></td>' +
        '<td><select class="toolbar-sel" data-status="' + o.id + '" style="padding:6px 10px;border:1px solid var(--line);border-radius:8px">' + opts + '</select></td>' +
        '<td><button class="btn btn-sm btn-ghost" data-del-order="' + o.id + '">حذف</button></td></tr>';
    }).join('');
    return '<div class="panel"><div class="panel-head"><h3>الطلبات</h3><div class="spacer"></div>' +
      '<div class="toolbar"><input id="oq" placeholder="ابحث برقم الطلب أو الاسم أو الموبايل" value="' + DK.esc(orderQuery) + '" style="min-width:240px">' +
      '<select id="of">' + ['الكل'].concat(statuses()).map(function (s) { return '<option' + (s === orderFilter ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div>' +
      '<table class="tbl"><thead><tr><th>الطلب</th><th>العميل</th><th>المدينة والمنتجات</th><th>الإجمالي</th><th>الحالة</th><th>تغيير الحالة</th><th></th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="7"><div class="empty">مفيش طلبات مطابقة.</div></td></tr>') + '</tbody></table></div>';
  }

  function products() {
    var list = d.products.filter(function (p) { return !prodQuery || p.name.indexOf(prodQuery) > -1; });
    var rows = list.map(function (p) {
      return '<tr><td><div style="display:flex;gap:10px;align-items:center"><div style="width:38px;height:38px;border-radius:9px;background:var(--soft);display:grid;place-items:center;font-size:18px">' + p.emoji + '</div>' + DK.esc(p.name) + '</div></td>' +
        '<td>' + DK.esc(p.cat) + '</td><td><b>' + DK.money(p.price) + '</b></td>' +
        '<td>' + (p.old ? DK.money(p.old) : '—') + '</td>' +
        '<td><button class="btn btn-sm btn-ghost" data-edit="' + p.id + '">تعديل</button> <button class="btn btn-sm btn-ghost" data-del="' + p.id + '">حذف</button></td></tr>';
    }).join('');
    return '<div class="panel"><div class="panel-head"><h3>المنتجات (' + d.products.length + ')</h3><div class="spacer"></div>' +
      '<div class="toolbar"><input id="pq" placeholder="ابحث عن منتج" value="' + DK.esc(prodQuery) + '"><button class="btn btn-primary btn-sm" id="addProd">+ منتج جديد</button></div></div>' +
      '<table class="tbl"><thead><tr><th>المنتج</th><th>الفئة</th><th>السعر</th><th>قبل الخصم</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="5"><div class="empty">مفيش منتجات.</div></td></tr>') + '</tbody></table></div>';
  }

  function customers() {
    var map = {};
    d.orders.forEach(function (o) {
      if (!map[o.phone]) map[o.phone] = { name: o.customer, phone: o.phone, city: o.city, count: 0, total: 0, last: o.date };
      map[o.phone].count++; map[o.phone].total += o.total;
      if (new Date(o.date) > new Date(map[o.phone].last)) map[o.phone].last = o.date;
    });
    var list = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.total - a.total; });
    return '<div class="panel"><div class="panel-head"><h3>العملاء (' + list.length + ')</h3></div><table class="tbl"><thead><tr><th>العميل</th><th>الموبايل</th><th>المدينة</th><th>عدد الطلبات</th><th>إجمالي الشراء</th><th>آخر طلب</th></tr></thead><tbody>' +
      list.map(function (c) {
        return '<tr><td><b>' + DK.esc(c.name) + '</b></td><td>' + DK.esc(c.phone) + '</td><td>' + DK.esc(c.city) + '</td><td>' + c.count + '</td><td><b>' + DK.money(c.total) + '</b></td><td class="small muted">' + DK.fmtDate(c.last) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function carts() {
    return '<div class="panel"><div class="panel-head"><h3>السلات المتروكة (' + d.carts.length + ')</h3><div class="spacer"></div><span class="small muted">عميل ساب السلة — فرصة بيع</span></div>' +
      '<table class="tbl"><thead><tr><th>العميل</th><th>الموبايل</th><th>القيمة</th><th>آخر خطوة</th><th>التاريخ</th><th></th></tr></thead><tbody>' +
      d.carts.map(function (c) {
        return '<tr><td><b>' + DK.esc(c.customer) + '</b></td><td>' + DK.esc(c.phone) + '</td><td>' + DK.money(c.total) + '</td><td>' + DK.esc(c.stage) + '</td><td class="small muted">' + DK.fmtDate(c.date) + '</td>' +
          '<td><button class="btn btn-sm btn-primary" data-remind="' + c.id + '">تذكير واتساب</button></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function shipping() {
    var carriers = [['بوسطة', 'تغطي كل المحافظات · 45 ج.م'], ['أرامكس', 'تغطية 27 محافظة · 60 ج.م'], ['J&T Express', 'تسليم 2-3 أيام · 50 ج.م'], ['رابيدو', 'القاهرة والجيزة · 35 ج.م']];
    return '<div class="panel"><div class="panel-head"><h3>شركات الشحن</h3></div><div class="panel-body"><div class="grid-2">' +
      carriers.map(function (c, i) {
        return '<div class="card" style="display:flex;align-items:center;gap:12px"><div class="icon">🚚</div><div style="flex:1"><h3 style="font-size:15px;margin:0">' + c[0] + '</h3><p class="small">' + c[1] + '</p></div>' +
          '<button class="btn btn-sm ' + (i === 0 ? 'btn-ok' : 'btn-ghost') + '" data-carrier="' + c[0] + '">' + (i === 0 ? 'متصلة' : 'ربط') + '</button></div>';
      }).join('') + '</div></div></div>' +
      '<div class="panel"><div class="panel-head"><h3>الدفع عند الاستلام</h3></div><div class="panel-body"><div class="kv"><span>تفعيل الدفع عند الاستلام (COD)</span><b>' + (d.store.cod ? 'مفعّل' : 'متوقف') + '</b></div>' +
      '<div class="kv"><span>رسوم الشحن</span><b>' + DK.money(45) + '</b></div><div class="kv"><span>بوابات الدفع الإلكتروني</span><b>Paymob · Fawry · Kashier (تجريبي)</b></div></div></div>';
  }

  function coupons() {
    return '<div class="panel"><div class="panel-head"><h3>الكوبونات</h3><div class="spacer"></div><button class="btn btn-primary btn-sm" id="addCoupon">+ كوبون</button></div>' +
      '<table class="tbl"><thead><tr><th>الكود</th><th>النوع</th><th>القيمة</th></tr></thead><tbody>' +
      d.coupons.map(function (c) { return '<tr><td><b>' + c.code + '</b></td><td>' + (c.type === 'percent' ? 'نسبة' : 'مبلغ ثابت') + '</td><td>' + (c.type === 'percent' ? c.value + '%' : DK.money(c.value)) + '</td></tr>'; }).join('') +
      '</tbody></table><div class="panel-body"><p class="small muted">جرّب كود <b>DOKKAN10</b> في صفحة الدفع بالمتجر — بيتطبق فعليًا على الطلب.</p></div></div>';
  }

  function themes() {
    return '<div class="panel"><div class="panel-head"><h3>ثيمات المتجر</h3><div class="spacer"></div><span class="small muted">الثيم الحالي: ' + DK.themeById(d.store.theme).name + '</span></div>' +
      '<div class="panel-body"><div class="theme-grid">' + DK.THEMES.map(function (t) {
        return '<div class="theme"><div class="shot" style="background:linear-gradient(135deg,' + t.g[0] + ',' + t.g[1] + ')"><span>' + t.emoji + ' ' + t.name + '</span></div>' +
          '<div class="meta"><div><b>' + t.name + '</b><small>' + t.cat + '</small></div><button class="btn btn-sm ' + (d.store.theme === t.id ? 'btn-ok' : 'btn-ghost') + '" data-theme="' + t.id + '">' + (d.store.theme === t.id ? 'مستخدم' : 'تفعيل') + '</button></div></div>';
      }).join('') + '</div></div></div>';
  }

  function settings() {
    return '<div class="panel"><div class="panel-head"><h3>إعدادات المتجر</h3></div><div class="panel-body">' +
      '<div class="grid-2"><div class="field"><label>اسم المتجر</label><input id="stName" value="' + DK.esc(d.store.name) + '"></div>' +
      '<div class="field"><label>رابط المتجر</label><div class="input-group"><span class="pre">.dokkan.store</span><input id="stSlug" value="' + DK.esc(d.store.slug) + '" dir="ltr"></div></div>' +
      '<div class="field"><label>البريد الإلكتروني</label><input id="stEmail" value="' + DK.esc(d.store.email) + '" dir="ltr"></div>' +
      '<div class="field"><label>رقم الموبايل</label><input id="stPhone" value="' + DK.esc(d.store.phone) + '" dir="ltr"></div>' +
      '<div class="field"><label>لون المتجر</label><input id="stColor" type="color" value="' + d.store.color + '" style="height:46px;padding:4px"></div>' +
      '<div class="field"><label>الدفع عند الاستلام</label><select id="stCod"><option value="1"' + (d.store.cod ? ' selected' : '') + '>مفعّل</option><option value="0"' + (!d.store.cod ? ' selected' : '') + '>متوقف</option></select></div></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-primary" id="saveSettings">حفظ الإعدادات</button>' +
      '<a class="btn btn-ghost" href="store.html">افتح المتجر</a>' +
      '<button class="btn btn-ghost" id="resetData">إعادة تعيين البيانات التجريبية</button></div>' +
      '<p class="small muted" style="margin-top:14px">كل البيانات محفوظة في المتصفح (localStorage) — دي نسخة تجريبية كاملة الوظائف بدون سيرفر.</p></div></div>';
  }

  var views = { overview: overview, orders: orders, products: products, customers: customers, carts: carts, shipping: shipping, coupons: coupons, themes: themes, settings: settings };

  function render() {
    var box = el('view');
    if (!box) return;
    box.innerHTML = views[view]();
    document.querySelectorAll('.snav button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === view); });
    var title = el('viewTitle');
    var names = { overview: 'نظرة عامة', orders: 'الطلبات', products: 'المنتجات', customers: 'العملاء', carts: 'السلات المتروكة', shipping: 'الشحن والدفع', coupons: 'الكوبونات', themes: 'الثيمات', settings: 'الإعدادات' };
    if (title) title.textContent = names[view];
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-view],[data-del],[data-edit],[data-del-order],[data-theme],[data-remind],[data-carrier],#addProd,#addCoupon,#saveSettings,#resetData');
    if (!t) return;

    if (t.hasAttribute('data-view')) { view = t.getAttribute('data-view'); render(); return; }

    if (t.id === 'addProd') { openProductModal(); return; }
    if (t.hasAttribute('data-edit')) { openProductModal(t.getAttribute('data-edit')); return; }
    if (t.hasAttribute('data-del')) {
      d.products = d.products.filter(function (p) { return p.id !== t.getAttribute('data-del'); });
      DK.save(d); render(); DK.toast('تم حذف المنتج'); return;
    }
    if (t.hasAttribute('data-del-order')) {
      d.orders = d.orders.filter(function (o) { return o.id !== t.getAttribute('data-del-order'); });
      DK.save(d); render(); DK.toast('تم حذف الطلب'); return;
    }
    if (t.hasAttribute('data-theme')) {
      d.store.theme = t.getAttribute('data-theme'); DK.save(d); render(); DK.toast('تم تفعيل الثيم على المتجر'); return;
    }
    if (t.hasAttribute('data-remind')) {
      var c = d.carts.filter(function (x) { return x.id === t.getAttribute('data-remind'); })[0];
      DK.toast('تم تجهيز رسالة تذكير لـ ' + (c ? c.customer : 'العميل') + ' (نسخة تجريبية)'); return;
    }
    if (t.hasAttribute('data-carrier')) {
      t.textContent = t.textContent === 'ربط' ? 'متصلة' : 'ربط';
      t.classList.toggle('btn-ok'); t.classList.toggle('btn-ghost');
      DK.toast('تم تحديث حالة الربط مع ' + t.getAttribute('data-carrier')); return;
    }
    if (t.id === 'addCoupon') {
      var code = prompt('كود الخصم؟', 'SAVE15');
      if (!code) return;
      d.coupons.push({ code: code.toUpperCase(), type: 'percent', value: 15 });
      DK.save(d); render(); DK.toast('تم إضافة الكوبون'); return;
    }
    if (t.id === 'saveSettings') {
      d.store.name = el('stName').value.trim() || d.store.name;
      d.store.slug = (el('stSlug').value.trim() || 'mystore').replace(/[^a-z0-9-]/gi, '').toLowerCase();
      d.store.email = el('stEmail').value.trim();
      d.store.phone = el('stPhone').value.trim();
      d.store.color = el('stColor').value;
      d.store.cod = el('stCod').value === '1';
      DK.save(d); render(); DK.toast('تم حفظ الإعدادات'); return;
    }
    if (t.id === 'resetData') { d = DK.reset(); render(); DK.toast('تمت إعادة البيانات التجريبية'); return; }
  });

  document.addEventListener('change', function (e) {
    var s = e.target.closest('[data-status]');
    if (s) {
      var o = d.orders.filter(function (x) { return x.id === s.getAttribute('data-status'); })[0];
      if (o) { o.status = s.value; DK.save(d); render(); DK.toast('حالة الطلب #' + o.code + ' بقت «' + s.value + '»'); }
    }
    var f = e.target.closest('#of');
    if (f) { orderFilter = f.value; render(); }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'oq') { orderQuery = e.target.value; render(); var i = el('oq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
    if (e.target.id === 'pq') { prodQuery = e.target.value; render(); var j = el('pq'); if (j) { j.focus(); j.setSelectionRange(j.value.length, j.value.length); } }
  });

  function openProductModal(id) {
    var p = id ? d.products.filter(function (x) { return x.id === id; })[0] : { name: '', price: '', old: '', cat: DK.CATS[1], emoji: '🛍️', desc: '' };
    var box = el('modalBox');
    box.innerHTML = '<h3>' + (id ? 'تعديل منتج' : 'منتج جديد') + '</h3>' +
      '<div class="field"><label>اسم المنتج</label><input id="mName" value="' + DK.esc(p.name) + '"></div>' +
      '<div class="grid-2"><div class="field"><label>السعر</label><input id="mPrice" type="number" value="' + (p.price || '') + '"></div>' +
      '<div class="field"><label>قبل الخصم</label><input id="mOld" type="number" value="' + (p.old || '') + '"></div></div>' +
      '<div class="grid-2"><div class="field"><label>الفئة</label><select id="mCat">' + DK.CATS.slice(1).map(function (c) { return '<option' + (c === p.cat ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>إيموجي/صورة</label><input id="mEmoji" value="' + DK.esc(p.emoji) + '" maxlength="4"></div></div>' +
      '<div class="field"><label>الوصف</label><textarea id="mDesc" rows="3">' + DK.esc(p.desc) + '</textarea></div>' +
      '<div style="display:flex;gap:10px"><button class="btn btn-primary" id="mSave">حفظ</button><button class="btn btn-ghost" id="mCancel">إلغاء</button></div>';
    el('modal').classList.add('open');
    el('mSave').onclick = function () {
      var name = el('mName').value.trim(), price = Number(el('mPrice').value);
      if (!name || !price) { DK.toast('الاسم والسعر مطلوبين'); return; }
      var data = { name: name, price: price, old: Number(el('mOld').value) || 0, cat: el('mCat').value, emoji: el('mEmoji').value || '🛍️', desc: el('mDesc').value.trim() };
      if (id) { var target = d.products.filter(function (x) { return x.id === id; })[0]; Object.keys(data).forEach(function (k) { target[k] = data[k]; }); }
      else { data.id = 'p' + Date.now(); d.products.unshift(data); }
      DK.save(d); el('modal').classList.remove('open'); render(); DK.toast('تم حفظ المنتج');
    };
    el('mCancel').onclick = function () { el('modal').classList.remove('open'); };
  }

  function init() {
    var m = metrics();
    var badge = el('newBadge');
    if (badge) badge.textContent = m.newCount;
    var sn = document.querySelectorAll('[data-store-name]');
    sn.forEach(function (x) { x.textContent = d.store.name; });
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
