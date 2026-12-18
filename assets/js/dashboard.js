/* Dokkan dashboard — real API client (Cloudflare Worker + D1). No localStorage data. */
(function () {
  'use strict';
  var api = window.DK_API;
  var storeId = localStorage.getItem('dokkan.storeId') || '';
  var store = null, role = 'owner', perms = {}, state = { orders: [], products: [], coupons: [], upsells: [], managers: [], sources: [], pages: [], addons: [] };
  var view = (location.hash || '#overview').slice(1), orderFilter = 'الكل', orderQuery = '', prodQuery = '';

  var el = function (id) { return document.getElementById(id); };
  var esc = DK.esc, money = DK.money;
  var statuses = ['جديد', 'تم الشحن', 'تم التسليم', 'ملغي'];

  function kpiCard(label, value, sub, dir) {
    return '<div class="kpi"><span>' + label + '</span><b>' + value + '</b><i class="' + (dir || 'up') + '">' + sub + '</i></div>';
  }
  function badge(s) { return '<span class="status ' + DK.statusClass(s) + '">' + s + '</span>'; }

  function boot() {
    if (!api || !api.enabled()) { showError('الـAPI مش متظبط'); return; }
    if (!api.token()) { location.href = 'login.html'; return; }
    api.me().then(function (d) {
      var stores = (d.stores || []).concat(d.shared || []);
      if (!stores.length) { location.href = 'register.html'; return; }
      var picked = stores.filter(function (s) { return s.id === storeId; })[0] || stores[0];
      storeId = picked.id; localStorage.setItem('dokkan.storeId', storeId);
      return api.store(storeId).then(function (r) { store = r.store; role = r.role; perms = r.perms || {}; loadAll(); });
    }).catch(function (e) {
      if (e.status === 401) { api.logout(); location.href = 'login.html'; return; }
      showError(e.message);
    });
  }

  function showError(msg) { el('view').innerHTML = '<div class="panel"><div class="panel-body"><b>خطأ:</b> ' + esc(msg) + '</div></div>'; }

  function loadAll() {
    return Promise.all([
      api.overview(storeId), api.products(storeId), api.coupons(storeId),
      api.upsells(storeId), api.managers(storeId), api.catalogSources(storeId),
      api.landingPages(storeId), api.addons(storeId)
    ]).then(function (r) {
      state.orders = r[0].orders || []; state.kpi = r[0].kpi || {};
      state.products = r[1].products || []; state.coupons = r[2].coupons || [];
      state.upsells = r[3].upsells || []; state.managers = r[4].managers || [];
      state.sources = r[5].sources || []; state.pages = r[6].pages || []; state.addons = r[7].addons || [];
      render();
    }).catch(function (e) { showError(e.message); });
  }

  /* ---------- views ---------- */
  function overview() {
    var k = state.kpi || {};
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      var n = new Date(d.getTime() + 86400000);
      var c = state.orders.filter(function (o) { var t = new Date(o.created_at); return t >= d && t < n; }).length;
      days.push({ label: d.toLocaleDateString('ar-EG', { weekday: 'short' }), count: c });
    }
    var max = Math.max.apply(null, days.map(function (x) { return x.count; }).concat([1]));
    var bars = days.map(function (x) {
      return '<div class="bar" style="height:' + Math.max(6, Math.round(x.count / max * 150)) + 'px" title="' + x.count + '"><span>' + x.label + '</span></div>';
    }).join('');
    var rows = state.orders.slice(0, 6).map(function (o) {
      return '<tr><td><b>#' + o.code + '</b><div class="small muted">' + DK.fmtDate(o.created_at) + '</div></td><td>' + esc(o.customer) + '<div class="small muted">' + esc(o.phone) + '</div></td><td>' + esc(o.city) + '</td><td><b>' + money(o.total) + '</b></td><td>' + badge(o.status) + '</td></tr>';
    }).join('');
    return '<div class="kpis">' +
      kpiCard('طلبات اليوم', k.today || 0, 'من الداتابيز', 'up') +
      kpiCard('إجمالي المبيعات', money(k.revenue || 0), 'بدون الملغي', 'up') +
      kpiCard('متوسط الطلب', money(k.aov || 0), 'لكل طلب مؤكد', 'up') +
      kpiCard('نسبة التسليم', (k.count ? Math.round((k.delivered || 0) / k.count * 100) : 0) + '%', 'من ' + (k.count || 0) + ' طلب', 'up') +
      '</div>' +
      '<div class="panel"><div class="panel-head"><h3>الطلبات آخر 7 أيام</h3><div class="spacer"></div><span class="small muted">' + state.orders.length + ' طلب</span></div><div class="panel-body"><div class="chart">' + bars + '</div><div style="height:26px"></div></div></div>' +
      '<div class="panel"><div class="panel-head"><h3>أحدث الطلبات</h3><div class="spacer"></div><button class="btn btn-ghost btn-sm" data-view="orders">كل الطلبات</button></div>' +
      '<table class="tbl"><thead><tr><th>الطلب</th><th>العميل</th><th>المدينة</th><th>الإجمالي</th><th>الحالة</th></tr></thead><tbody>' + (rows || '<tr><td colspan="5"><div class="empty">لسه مفيش طلبات.</div></td></tr>') + '</tbody></table></div>';
  }

  function orders() {
    var list = state.orders.filter(function (o) {
      var okS = orderFilter === 'الكل' || o.status === orderFilter;
      var q = orderQuery.trim();
      var okQ = !q || String(o.code).indexOf(q) > -1 || (o.customer || '').indexOf(q) > -1 || (o.phone || '').indexOf(q) > -1;
      return okS && okQ;
    });
    var rows = list.map(function (o) {
      var items = []; try { items = JSON.parse(o.items || '[]'); } catch (e) {}
      var opts = statuses.map(function (s) { return '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>'; }).join('');
      return '<tr><td><b>#' + o.code + '</b><div class="small muted">' + DK.fmtDate(o.created_at) + '</div></td>' +
        '<td>' + esc(o.customer) + '<div class="small muted">' + esc(o.phone) + '</div></td>' +
        '<td>' + esc(o.city) + '<div class="small muted">' + items.map(function (i) { return esc(i.name) + ' ×' + i.qty; }).join('، ') + '</div></td>' +
        '<td><b>' + money(o.total) + '</b><div class="small muted">خصم ' + money(o.discount || 0) + '</div></td>' +
        '<td>' + badge(o.status) + '</td>' +
        '<td><select data-status="' + o.id + '" style="padding:6px 10px;border:1px solid var(--line);border-radius:8px">' + opts + '</select></td>' +
        '<td><button class="btn btn-sm btn-ghost" data-del-order="' + o.id + '">حذف</button></td></tr>';
    }).join('');
    return '<div class="panel"><div class="panel-head"><h3>الطلبات</h3><div class="spacer"></div><div class="toolbar">' +
      '<input id="oq" placeholder="ابحث بالاسم أو الموبايل" value="' + esc(orderQuery) + '">' +
      '<select id="of">' + ['الكل'].concat(statuses).map(function (s) { return '<option' + (s === orderFilter ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div>' +
      '<table class="tbl"><thead><tr><th>الطلب</th><th>العميل</th><th>المدينة والمنتجات</th><th>الإجمالي</th><th>الحالة</th><th>تغيير</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="7"><div class="empty">مفيش طلبات مطابقة.</div></td></tr>') + '</tbody></table></div>';
  }

  function products() {
    var list = state.products.filter(function (p) { return !prodQuery || (p.name || '').indexOf(prodQuery) > -1; });
    var rows = list.map(function (p) {
      return '<tr><td><div style="display:flex;gap:10px;align-items:center"><div style="width:38px;height:38px;border-radius:9px;background:var(--soft);display:grid;place-items:center;font-size:18px">' + esc(p.emoji) + '</div>' + esc(p.name) + '</div></td>' +
        '<td>' + esc(p.category) + '</td><td><b>' + money(p.price) + '</b></td><td>' + (p.old_price ? money(p.old_price) : '—') + '</td>' +
        '<td><button class="btn btn-sm btn-ghost" data-edit="' + p.id + '">تعديل</button> <button class="btn btn-sm btn-ghost" data-del="' + p.id + '">حذف</button></td></tr>';
    }).join('');
    return '<div class="panel"><div class="panel-head"><h3>المنتجات (' + state.products.length + ')</h3><div class="spacer"></div><div class="toolbar">' +
      '<input id="pq" placeholder="ابحث عن منتج" value="' + esc(prodQuery) + '"><button class="btn btn-primary btn-sm" id="addProd">+ منتج</button>' +
      '<button class="btn btn-ghost btn-sm" data-view="catalog">استيراد كتالوج</button></div></div>' +
      '<table class="tbl"><thead><tr><th>المنتج</th><th>الفئة</th><th>السعر</th><th>قبل الخصم</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="5"><div class="empty">مفيش منتجات.</div></td></tr>') + '</tbody></table></div>';
  }

  function customers() {
    var map = {};
    state.orders.forEach(function (o) {
      if (!map[o.phone]) map[o.phone] = { name: o.customer, phone: o.phone, city: o.city, count: 0, total: 0, last: o.created_at };
      map[o.phone].count++; map[o.phone].total += o.total;
      if (new Date(o.created_at) > new Date(map[o.phone].last)) map[o.phone].last = o.created_at;
    });
    var list = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.total - a.total; });
    return '<div class="panel"><div class="panel-head"><h3>العملاء (' + list.length + ')</h3></div><table class="tbl"><thead><tr><th>العميل</th><th>الموبايل</th><th>المدينة</th><th>الطلبات</th><th>الإجمالي</th><th>آخر طلب</th></tr></thead><tbody>' +
      (list.map(function (c) {
        return '<tr><td><b>' + esc(c.name) + '</b></td><td>' + esc(c.phone) + '</td><td>' + esc(c.city) + '</td><td>' + c.count + '</td><td><b>' + money(c.total) + '</b></td><td class="small muted">' + DK.fmtDate(c.last) + '</td></tr>';
      }).join('') || '<tr><td colspan="6"><div class="empty">مفيش عملاء لسه.</div></td></tr>') + '</tbody></table></div>';
  }

  function addons() {
    var items = [
      { key: 'landing_import', icon: '📥', title: 'استيراد صفحات الهبوط', desc: 'الزق HTML أو رابط صفحة، والمنصة تحولها لصفحة هبوط + منتج في متجرك.' },
      { key: 'easy_catalog', icon: '📦', title: 'Easy Catalog', desc: 'استيراد كتالوج منتجات كامل مرة واحدة (JSON) مع سجل مصادر.' },
      { key: 'upsell', icon: '📈', title: 'Upsell / Cross-sell', desc: 'عروض بتتطبق على حساب الطلب في السيرفر: نسبة خصم أو منتج هدية.' },
      { key: 'managers', icon: '👥', title: 'مدراء المتجر', desc: 'دعوة مدراء بصلاحيات محددة (طلبات/منتجات/تسويق) على نفس المتجر.' }
    ];
    var on = function (k) { var a = state.addons.filter(function (x) { return x.key === k; })[0]; return a ? !!a.enabled : false; };
    return '<div class="panel"><div class="panel-head"><h3>الإضافات</h3><div class="spacer"></div><span class="small muted">بتتخزن في الداتابيز وتتحكم من الـAPI</span></div><div class="panel-body"><div class="grid-2">' +
      items.map(function (i) {
        return '<div class="card" style="display:flex;gap:12px;align-items:flex-start"><div class="icon">' + i.icon + '</div>' +
          '<div style="flex:1"><h3 style="font-size:15px;margin:0">' + i.title + ' <span class="badge-soon" style="background:' + (on(i.key) ? 'var(--ok-soft);color:#0B7A56' : '') + '">' + (on(i.key) ? 'مفعّلة' : 'متوقفة') + '</span></h3>' +
          '<p class="small">' + i.desc + '</p>' +
          '<div style="display:flex;gap:8px;margin-top:8px">' +
          '<button class="btn btn-sm ' + (on(i.key) ? 'btn-ghost' : 'btn-ok') + '" data-addon="' + i.key + '" data-on="' + (on(i.key) ? '0' : '1') + '">' + (on(i.key) ? 'إيقاف' : 'تفعيل') + '</button>' +
          '<button class="btn btn-sm btn-ghost" data-view="' + ({ landing_import: 'landing', easy_catalog: 'catalog', upsell: 'upsells', managers: 'team' })[i.key] + '">فتح</button>' +
          '</div></div></div>';
      }).join('') + '</div></div></div>';
  }

  function catalog() {
    return '<div class="panel"><div class="panel-head"><h3>Easy Catalog — استيراد كتالوج</h3></div><div class="panel-body">' +
      '<div class="field"><label>اسم المصدر</label><input id="catName" placeholder="مثال: كتالوج المورد"></div>' +
      '<div class="field"><label>منتجات (JSON array)</label><textarea id="catJson" rows="6" dir="ltr" placeholder=\'[{"name":"منتج","price":300,"category":"إلكترونيات"}]\'></textarea><div class="hint">كل منتج: name, price, old_price, emoji, category, description, stock</div></div>' +
      '<button class="btn btn-primary" id="catImport">استيراد</button>' +
      '</div></div>' +
      '<div class="panel"><div class="panel-head"><h3>سجل المصادر</h3></div><table class="tbl"><thead><tr><th>المصدر</th><th>المنتجات</th><th>آخر مزامنة</th></tr></thead><tbody>' +
      (state.sources.map(function (s) { return '<tr><td><b>' + esc(s.name) + '</b></td><td>' + s.items_count + '</td><td class="small muted">' + DK.fmtDate(s.last_sync) + '</td></tr>'; }).join('') || '<tr><td colspan="3"><div class="empty">لسه مفيش استيراد.</div></td></tr>') +
      '</tbody></table></div>';
  }

  function landing() {
    return '<div class="panel"><div class="panel-head"><h3>استيراد صفحة هبوط</h3></div><div class="panel-body">' +
      '<div class="grid-2"><div class="field"><label>عنوان الصفحة</label><input id="lpTitle" placeholder="ساعة ذكية Smart Watch"></div>' +
      '<div class="field"><label>السعر</label><input id="lpPrice" type="number" placeholder="1450"></div></div>' +
      '<div class="field"><label>عنوان فرعي / وصف</label><input id="lpSub" placeholder="شاشة AMOLED وبطارية 7 أيام"></div>' +
      '<div class="field"><label>HTML الصفحة (اختياري)</label><textarea id="lpHtml" rows="5" dir="ltr" placeholder="<section>...</section>"></textarea></div>' +
      '<button class="btn btn-primary" id="lpImport">استيراد + إنشاء منتج</button></div></div>' +
      '<div class="panel"><div class="panel-head"><h3>الصفحات المستوردة</h3></div><table class="tbl"><thead><tr><th>الصفحة</th><th>السعر</th><th>المصدر</th><th>التاريخ</th></tr></thead><tbody>' +
      (state.pages.map(function (p) { return '<tr><td><b>' + esc(p.title) + '</b><div class="small muted">' + esc(p.sub) + '</div></td><td>' + money(p.price) + '</td><td>' + esc(p.source) + '</td><td class="small muted">' + DK.fmtDate(p.created_at) + '</td></tr>'; }).join('') || '<tr><td colspan="4"><div class="empty">مفيش صفحات.</div></td></tr>') +
      '</tbody></table></div>';
  }

  function upsells() {
    var opts = state.products.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('');
    return '<div class="panel"><div class="panel-head"><h3>Upsell / Cross-sell</h3></div><div class="panel-body">' +
      '<div class="grid-2"><div class="field"><label>اسم العرض</label><input id="upName" placeholder="اشترِ ساعة وخد شنطة بنص السعر"></div>' +
      '<div class="field"><label>النوع</label><select id="upKind"><option value="percent_off">خصم نسبة على الطلب</option><option value="free_item">منتج هدية</option></select></div>' +
      '<div class="field"><label>المنتج المحفّز</label><select id="upTrigger">' + opts + '</select></div>' +
      '<div class="field"><label>نسبة الخصم %</label><input id="upPercent" type="number" value="10"></div></div>' +
      '<button class="btn btn-primary" id="upAdd">إضافة العرض</button>' +
      '<p class="small muted" style="margin-top:10px">العرض بيتطبق فعليًا على حساب الطلب في السيرفر (شوف discount في الطلب).</p></div></div>' +
      '<div class="panel"><div class="panel-head"><h3>العروض النشطة</h3></div><table class="tbl"><thead><tr><th>العرض</th><th>النوع</th><th>المحفّز</th><th></th></tr></thead><tbody>' +
      (state.upsells.map(function (u) {
        var trig = (state.products.filter(function (p) { return p.id === u.trigger_product; })[0] || {}).name || '—';
        return '<tr><td><b>' + esc(u.name) + '</b></td><td>' + (u.kind === 'free_item' ? 'منتج هدية' : 'خصم نسبة') + '</td><td>' + esc(trig) + '</td><td><button class="btn btn-sm btn-ghost" data-del-upsell="' + u.id + '">حذف</button></td></tr>';
      }).join('') || '<tr><td colspan="4"><div class="empty">مفيش عروض.</div></td></tr>') + '</tbody></table></div>';
  }

  function team() {
    return '<div class="panel"><div class="panel-head"><h3>مدراء المتجر</h3><div class="spacer"></div><span class="small muted">' + (role === 'owner' ? 'أنت المالك' : 'أنت مدير') + '</span></div><div class="panel-body">' +
      (role === 'owner' ? '<div class="grid-2"><div class="field"><label>بريد المدير</label><input id="mgEmail" placeholder="manager@example.com" dir="ltr"></div>' +
        '<div class="field"><label>الصلاحيات</label><select id="mgPerms"><option value="orders,products">طلبات + منتجات</option><option value="orders">طلبات فقط</option><option value="products">منتجات فقط</option><option value="orders,products,marketing">طلبات + منتجات + تسويق</option><option value="all">كل الصلاحيات</option></select></div></div>' +
        '<button class="btn btn-primary" id="mgAdd">دعوة مدير</button>' : '<p class="small muted">إدارة المدراء للمالك فقط.</p>') +
      '</div></div>' +
      '<div class="panel"><div class="panel-head"><h3>الفريق</h3></div><table class="tbl"><thead><tr><th>البريد</th><th>الدور</th><th>الصلاحيات</th><th></th></tr></thead><tbody>' +
      (state.managers.map(function (m) {
        var p = {}; try { p = JSON.parse(m.perms || '{}'); } catch (e) {}
        return '<tr><td>' + esc(m.email) + '</td><td>' + esc(m.role) + '</td><td class="small">' + Object.keys(p).filter(function (k) { return p[k]; }).join(' · ') + '</td>' +
          '<td>' + (role === 'owner' ? '<button class="btn btn-sm btn-ghost" data-del-manager="' + m.id + '">إزالة</button>' : '') + '</td></tr>';
      }).join('') || '<tr><td colspan="4"><div class="empty">مفيش مدراء.</div></td></tr>') + '</tbody></table></div>';
  }

  function settings() {
    return '<div class="panel"><div class="panel-head"><h3>إعدادات المتجر</h3></div><div class="panel-body">' +
      '<div class="grid-2"><div class="field"><label>اسم المتجر</label><input id="stName" value="' + esc(store.name) + '"></div>' +
      '<div class="field"><label>الرابط</label><input id="stSlug" value="' + esc(store.slug) + '" dir="ltr" disabled></div>' +
      '<div class="field"><label>لون المتجر</label><input id="stColor" type="color" value="' + esc(store.color) + '" style="height:46px;padding:4px"></div>' +
      '<div class="field"><label>رسوم الشحن</label><input id="stShip" type="number" value="' + (store.shipping || 45) + '"></div></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-primary" id="saveSettings">حفظ</button><a class="btn btn-ghost" href="store.html?store=' + encodeURIComponent(store.slug) + '" target="_blank">افتح المتجر</a>' +
      '<button class="btn btn-ghost" id="logout">خروج</button></div>' +
      '<p class="small muted" style="margin-top:14px">البيانات على Cloudflare D1 (SQLite) — مستخدمين، متاجر، صلاحيات، منتجات، طلبات، إضافات.</p></div></div>';
  }

  function themes() {
    var cur = (store && store.theme) || 'general';
    return '<div class="panel"><div class="panel-head"><h3>ثيمات المتجر</h3><div class="spacer"></div><span class="small muted">الثيم الحالي: ' + DK.themeById(cur).name + '</span></div><div class="panel-body"><div class="theme-grid">' +
      DK.THEMES.map(function (t) {
        return '<div class="theme"><div class="shot" style="background:linear-gradient(135deg,' + t.g[0] + ',' + t.g[1] + ')"><span>' + t.emoji + ' ' + t.name + '</span></div>' +
          '<div class="meta"><div><b>' + t.name + '</b><small>' + t.cat + '</small></div><button class="btn btn-sm ' + (cur === t.id ? 'btn-ok' : 'btn-ghost') + '" data-theme="' + t.id + '">' + (cur === t.id ? 'مستخدم' : 'تفعيل') + '</button></div></div>';
      }).join('') + '</div></div></div>';
  }

  var views = { overview: overview, orders: orders, products: products, customers: customers, addons: addons, catalog: catalog, landing: landing, upsells: upsells, team: team, themes: themes, settings: settings };
  var names = { overview: 'نظرة عامة', orders: 'الطلبات', products: 'المنتجات', customers: 'العملاء', addons: 'الإضافات', catalog: 'Easy Catalog', landing: 'صفحات الهبوط', upsells: 'Upsell', team: 'المدراء', themes: 'الثيمات', settings: 'الإعدادات' };

  function render() {
    if (location.hash.slice(1) !== view) history.replaceState(null, '', '#' + view);
    el('view').innerHTML = (views[view] || overview)();
    document.querySelectorAll('.snav button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === view); });
    if (el('viewTitle')) el('viewTitle').textContent = names[view] || '';
    if (el('storeNameTop')) el('storeNameTop').textContent = store.name;
    if (el('storeSlugTop')) el('storeSlugTop').textContent = store.slug + '.dokkan.store';
    if (el('newBadge')) el('newBadge').textContent = state.orders.filter(function (o) { return o.status === 'جديد'; }).length;
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-view],[data-del],[data-edit],[data-del-order],[data-del-upsell],[data-del-manager],[data-addon],[data-theme],#addProd,#catImport,#lpImport,#upAdd,#mgAdd,#logout,#saveSettings');
    if (!t) return;
    if (t.hasAttribute('data-view')) { view = t.getAttribute('data-view'); render(); return; }
    if (t.id === 'logout') { api.logout(); localStorage.removeItem('dokkan.storeId'); location.href = 'login.html'; return; }
    if (t.hasAttribute('data-theme')) {
      var th = t.getAttribute('data-theme'), tt = DK.themeById(th);
      api.updateStore(storeId, { theme: th, color: tt.g[0] }).then(function (r) { store = r.store; DK.toast('الثيم اتفعّل على المتجر'); render(); }).catch(function (err) { DK.toast(err.message); });
      return;
    }
    if (t.id === 'saveSettings') {
      api.updateStore(storeId, { name: el('stName').value, color: el('stColor').value, shipping: Number(el('stShip').value) || 45 })
        .then(function (r) { store = r.store; DK.toast('الإعدادات اتحفظت'); render(); }).catch(function (err) { DK.toast(err.message); });
      return;
    }
    if (t.id === 'addProd') return openProduct();
    if (t.hasAttribute('data-edit')) return openProduct(t.getAttribute('data-edit'));
    if (t.hasAttribute('data-del')) { api.deleteProduct(storeId, t.getAttribute('data-del')).then(loadAll).then(function () { DK.toast('اتحذف'); }); return; }
    if (t.hasAttribute('data-del-order')) { api.deleteOrder(storeId, t.getAttribute('data-del-order')).then(loadAll).then(function () { DK.toast('الطلب اتحذف'); }); return; }
    if (t.hasAttribute('data-del-upsell')) { api.deleteUpsell(storeId, t.getAttribute('data-del-upsell')).then(loadAll); return; }
    if (t.hasAttribute('data-del-manager')) { api.removeManager(storeId, t.getAttribute('data-del-manager')).then(loadAll); return; }
    if (t.hasAttribute('data-addon')) {
      var key = t.getAttribute('data-addon'), on = t.getAttribute('data-on') === '1';
      api.setAddon(storeId, key, on).then(loadAll).then(function () { DK.toast(on ? 'الإضافة اتفعّلت' : 'الإضافة اتوقفت'); }).catch(function (err) { DK.toast(err.message); });
      return;
    }
    if (t.id === 'catImport') {
      var items; try { items = JSON.parse(el('catJson').value); } catch (err) { DK.toast('JSON غير صحيح'); return; }
      api.importCatalog(storeId, { name: el('catName').value || 'استيراد', items: items }).then(function (r) {
        DK.toast('تم استيراد ' + r.imported + ' منتج'); loadAll();
      }).catch(function (err) { DK.toast(err.message); });
      return;
    }
    if (t.id === 'lpImport') {
      api.importLanding(storeId, { title: el('lpTitle').value, sub: el('lpSub').value, price: Number(el('lpPrice').value) || 0, html: el('lpHtml').value, source: 'dashboard' })
        .then(function () { DK.toast('الصفحة اتضافت'); loadAll(); }).catch(function (err) { DK.toast(err.message); });
      return;
    }
    if (t.id === 'upAdd') {
      api.addUpsell(storeId, { name: el('upName').value || 'عرض', kind: el('upKind').value, trigger_product: el('upTrigger').value, config: { percent: Number(el('upPercent').value) || 10 } })
        .then(function () { DK.toast('العرض اتضاف'); loadAll(); }).catch(function (err) { DK.toast(err.message); });
      return;
    }
    if (t.id === 'mgAdd') {
      var permsMap = {};
      el('mgPerms').value.split(',').forEach(function (p) { permsMap[p] = true; });
      api.addManager(storeId, { email: el('mgEmail').value, perms: permsMap }).then(function (r) {
        DK.toast(r.linked ? 'المدير اتضاف واتربط بحسابه' : 'دعوة اتحفظت — هيتربط لما يسجل بنفس البريد'); loadAll();
      }).catch(function (err) { DK.toast(err.message); });
      return;
    }
  });

  document.addEventListener('change', function (e) {
    var s = e.target.closest('[data-status]');
    if (s) { api.setOrderStatus(storeId, s.getAttribute('data-status'), s.value).then(loadAll).then(function () { DK.toast('الحالة اتحدثت'); }); }
    if (e.target.id === 'of') { orderFilter = e.target.value; render(); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'oq') { orderQuery = e.target.value; render(); var i = el('oq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
    if (e.target.id === 'pq') { prodQuery = e.target.value; render(); var j = el('pq'); if (j) { j.focus(); j.setSelectionRange(j.value.length, j.value.length); } }
  });

  function openProduct(id) {
    var p = id ? state.products.filter(function (x) { return x.id === id; })[0] : { name: '', price: '', old_price: '', category: DK.CATS[1], emoji: '🛍️', description: '' };
    el('modalBox').innerHTML = '<h3>' + (id ? 'تعديل منتج' : 'منتج جديد') + '</h3>' +
      '<div class="field"><label>الاسم</label><input id="mName" value="' + esc(p.name) + '"></div>' +
      '<div class="grid-2"><div class="field"><label>السعر</label><input id="mPrice" type="number" value="' + (p.price || '') + '"></div>' +
      '<div class="field"><label>قبل الخصم</label><input id="mOld" type="number" value="' + (p.old_price || '') + '"></div></div>' +
      '<div class="grid-2"><div class="field"><label>الفئة</label><select id="mCat">' + DK.CATS.slice(1).map(function (c) { return '<option' + (c === p.category ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>إيموجي</label><input id="mEmoji" value="' + esc(p.emoji) + '" maxlength="4"></div></div>' +
      '<div class="field"><label>الوصف</label><textarea id="mDesc" rows="3">' + esc(p.description || '') + '</textarea></div>' +
      '<div style="display:flex;gap:10px"><button class="btn btn-primary" id="mSave">حفظ</button><button class="btn btn-ghost" id="mCancel">إلغاء</button></div>';
    el('modal').classList.add('open');
    el('mSave').onclick = function () {
      var data = { name: el('mName').value, price: Number(el('mPrice').value), old_price: Number(el('mOld').value) || 0, category: el('mCat').value, emoji: el('mEmoji').value, description: el('mDesc').value };
      var call = id ? api.updateProduct(storeId, id, data) : api.addProduct(storeId, data);
      call.then(function () { el('modal').classList.remove('open'); DK.toast('اتحفظ'); loadAll(); }).catch(function (err) { DK.toast(err.message); });
    };
    el('mCancel').onclick = function () { el('modal').classList.remove('open'); };
  }

  window.addEventListener('hashchange', function () {
    var v = location.hash.slice(1);
    if (v && views[v] && v !== view) { view = v; if (store) render(); }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
