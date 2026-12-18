/* Dokkan — shared app logic (data layer, header, toasts, helpers) */
(function () {
  'use strict';
  var KEY = 'dokkan.v1';

  var THEMES = [
    { id: 'elite', name: 'ELITE Fit', cat: 'الصحة واللياقة', g: ['#0EA5E9', '#22D3EE'], emoji: '🏋️' },
    { id: 'blast', name: 'Blast Handmade', cat: 'الهدايا والهاند ميد', g: ['#F97316', '#FBBF24'], emoji: '🎁' },
    { id: 'vantage', name: 'Vantage Electronics', cat: 'الإلكترونيات', g: ['#1E293B', '#64748B'], emoji: '💻' },
    { id: 'foodbite', name: 'Dokkan Bite', cat: 'الطعام والمشروبات', g: ['#EF4444', '#F59E0B'], emoji: '🍔' },
    { id: 'phoenixbags', name: 'Phoenix Bags', cat: 'أحذية وشنط', g: ['#7C3AED', '#EC4899'], emoji: '👜' },
    { id: 'nature', name: 'Nature Handmade', cat: 'الهدايا والهاند ميد', g: ['#16A34A', '#84CC16'], emoji: '🌿' },
    { id: 'phoenixsport', name: 'Phoenix Sports', cat: 'ملابس وأزياء', g: ['#111827', '#4B5563'], emoji: '👟' },
    { id: 'hype', name: 'Hype Electronics', cat: 'الإلكترونيات', g: ['#2563EB', '#38BDF8'], emoji: '🎧' },
    { id: 'glow', name: 'Glow Beauty', cat: 'مستحضرات تجميل', g: ['#DB2777', '#F9A8D4'], emoji: '💄' },
    { id: 'watchbox', name: 'Watch Box', cat: 'ساعات ونظارات', g: ['#0F172A', '#C8A24A'], emoji: '⌚' },
    { id: 'kids', name: 'Kids World', cat: 'مستلزمات الأطفال', g: ['#0EA5E9', '#FDE68A'], emoji: '🧸' },
    { id: 'petzone', name: 'Pet Zone', cat: 'الحيوانات الأليفة', g: ['#059669', '#FBBF24'], emoji: '🐾' },
    { id: 'greenhouse', name: 'Green House', cat: 'الزراعة والحدائق', g: ['#15803D', '#22C55E'], emoji: '🪴' },
    { id: 'homey', name: 'Homey Decor', cat: 'الأثاث والديكور', g: ['#B45309', '#FCD34D'], emoji: '🛋️' },
    { id: 'scent', name: 'Scent Lab', cat: 'عطور', g: ['#6D28D9', '#A78BFA'], emoji: '🧴' },
    { id: 'books', name: 'Book Corner', cat: 'الكتب', g: ['#334155', '#94A3B8'], emoji: '📚' },
    { id: 'auto', name: 'Auto Parts', cat: 'السيارات والإكسسوارات', g: ['#1F2937', '#EF4444'], emoji: '🚗' },
    { id: 'jewel', name: 'Jewel House', cat: 'إكسسوارات ومجوهرات', g: ['#9D174D', '#FBCFE8'], emoji: '💎' },
    { id: 'tools', name: 'Tool Master', cat: 'الأدوات والمعدات', g: ['#B45309', '#78716C'], emoji: '🔧' },
    { id: 'digital', name: 'Digital Store', cat: 'المنتجات الرقمية', g: ['#4338CA', '#22D3EE'], emoji: '💾' },
    { id: 'kitchen', name: 'Kitchen Plus', cat: 'المنزل والمطبخ', g: ['#0F766E', '#5EEAD4'], emoji: '🍳' },
    { id: 'general', name: 'Dokkan General', cat: 'متجر عام', g: ['#5B3DF5', '#8B6BFF'], emoji: '🛍️' },
    { id: 'shoes', name: 'Sneaker Hub', cat: 'أحذية وشنط', g: ['#111827', '#22C55E'], emoji: '👟' },
    { id: 'baby', name: 'Baby Care', cat: 'مستحضرات تجميل', g: ['#F472B6', '#FDE68A'], emoji: '🍼' }
  ];

  var CATS = ['الكل', 'الصحة واللياقة', 'الهدايا والهاند ميد', 'الإلكترونيات', 'الطعام والمشروبات', 'أحذية وشنط', 'ملابس وأزياء', 'مستحضرات تجميل', 'ساعات ونظارات', 'الألعاب والهوايات', 'مستلزمات الأطفال', 'الحيوانات الأليفة', 'الزراعة والحدائق', 'الأثاث والديكور', 'عطور', 'الكتب', 'السيارات والإكسسوارات', 'إكسسوارات ومجوهرات', 'الأدوات والمعدات', 'المنتجات الرقمية', 'المنزل والمطبخ', 'متجر عام'];

  function seed() {
    var products = [
      { id: 'p1', name: 'ساعة ذكية Smart Watch Pro', price: 1450, old: 1900, emoji: '⌚', cat: 'ساعات ونظارات', desc: 'شاشة AMOLED 1.9 بوصة، مقاومة للماء، بطارية 7 أيام، مكالمات بلوتوث.' },
      { id: 'p2', name: 'سماعة بلوتوث TWS Air', price: 690, old: 950, emoji: '🎧', cat: 'الإلكترونيات', desc: 'عزل ضجيج، 30 ساعة تشغيل مع العلبة، شحن سريع Type-C.' },
      { id: 'p3', name: 'حقيبة ظهر مقاومة للماء', price: 520, old: 700, emoji: '🎒', cat: 'أحذية وشنط', desc: 'قماش أوكسفورد مقاوم للماء، جيب لابتوب 15.6، منفذ USB.' },
      { id: 'p4', name: 'مكنسة سيارة لاسلكية', price: 890, old: 1200, emoji: '🚗', cat: 'السيارات والإكسسوارات', desc: 'شفط 8000Pa، بطارية 6000mAh، 3 رؤوس للتنظيف.' },
      { id: 'p5', name: 'طقم أدوات مطبخ 12 قطعة', price: 780, old: 990, emoji: '🍳', cat: 'المنزل والمطبخ', desc: 'ستانلس ستيل، مقاوم للخدش، مقابض مانعة للحرارة.' },
      { id: 'p6', name: 'سيروم فيتامين C', price: 340, old: 450, emoji: '🧴', cat: 'مستحضرات تجميل', desc: 'تركيز 20%، يوحّد لون البشرة ويقلل البقع الداكنة.' },
      { id: 'p7', name: 'جهاز تدليك رقبة كهربائي', price: 640, old: 850, emoji: '💆', cat: 'الصحة واللياقة', desc: '6 أوضاع، 15 دقيقة إيقاف تلقائي، خفيف على السفر.' },
      { id: 'p8', name: 'لعبة تركيب 500 قطعة', price: 290, old: 380, emoji: '🧩', cat: 'الألعاب والهوايات', desc: 'آمنة للأطفال 6+، تنمي التفكير المنطقي، علبة معدنية.' },
      { id: 'p9', name: 'لمبة LED ذكية واي فاي', price: 210, old: 300, emoji: '💡', cat: 'الإلكترونيات', desc: '16 مليون لون، تحكم من الموبايل، تعمل مع أليكسا.' },
      { id: 'p10', name: 'مصباح مكتب LED قابل للطي', price: 430, old: 560, emoji: '🪔', cat: 'الأثاث والديكور', desc: '3 درجات إضاءة، شحن USB، تصميم معدني.' },
      { id: 'p11', name: 'حزام رياضي للجري', price: 180, old: 250, emoji: '🏃', cat: 'الصحة واللياقة', desc: 'مقاوم للعرق، جيوب للموبايل والمفاتيح، يتسع 80-120 سم.' },
      { id: 'p12', name: 'طقم عطور شرقي 3 قطع', price: 560, old: 720, emoji: '🧴', cat: 'عطور', desc: 'عود ومسك وعنبر، ثبات 8 ساعات، علبة هدية.' }
    ];
    var names = ['أحمد سمير', 'منى عادل', 'كريم فتحي', 'سارة محمود', 'يوسف علي', 'هبة مصطفى', 'محمود رضا', 'نورهان حسن'];
    var cities = ['القاهرة', 'الجيزة', 'الإسكندرية', 'المنصورة', 'أسيوط', 'طنطا'];
    var statuses = ['جديد', 'تم الشحن', 'تم التسليم', 'ملغي'];
    var orders = [];
    for (var i = 0; i < 14; i++) {
      var p = products[i % products.length];
      var qty = 1 + (i % 2);
      var total = p.price * qty + 45;
      var d = new Date(Date.now() - (i % 7) * 86400000 - (i % 5) * 3600000);
      orders.push({
        id: 'o' + (1000 + i),
        code: 3965 - i,
        customer: names[i % names.length],
        phone: '0100' + String(1000000 + i * 34567).slice(0, 7),
        city: cities[i % cities.length],
        address: 'شارع الجامعة، عمارة 12، الدور 3',
        notes: '',
        items: [{ id: p.id, name: p.name, price: p.price, qty: qty }],
        total: total,
        shipping: 45,
        status: statuses[i < 4 ? i % 2 : i % 4],
        date: d.toISOString(),
        source: i % 3 === 0 ? 'فيسبوك' : (i % 3 === 1 ? 'تيك توك' : 'مباشر'),
        acceptance: [88, 62, 34, 91, 77, 55][i % 6]
      });
    }
    return {
      store: {
        name: 'متجر دكّان التجريبي', slug: 'mystore', email: 'ahmedezzatelsayad@gmail.com', phone: '01000000000',
        category: 'متجر عام', country: 'مصر', theme: 'general', color: '#5B3DF5', cod: true,
        createdAt: new Date().toISOString()
      },
      products: products,
      orders: orders,
      coupons: [
        { code: 'DOKKAN10', type: 'percent', value: 10 },
        { code: 'FREE50', type: 'fixed', value: 50 }
      ],
      carts: [
        { id: 'c1', customer: 'مصطفى كامل', phone: '01223334455', total: 1450, items: 1, date: new Date(Date.now() - 7200000).toISOString(), stage: 'صفحة الدفع' },
        { id: 'c2', customer: 'دينا فؤاد', phone: '01555667788', total: 690, items: 2, date: new Date(Date.now() - 18000000).toISOString(), stage: 'السلة' },
        { id: 'c3', customer: 'زائر', phone: '—', total: 520, items: 1, date: new Date(Date.now() - 40000000).toISOString(), stage: 'صفحة المنتج' }
      ],
      pages: []
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) { var s = seed(); localStorage.setItem(KEY, JSON.stringify(s)); return s; }
      var d = JSON.parse(raw);
      if (!d.store || !d.products) { var s2 = seed(); localStorage.setItem(KEY, JSON.stringify(s2)); return s2; }
      return d;
    } catch (e) {
      var s3 = seed(); try { localStorage.setItem(KEY, JSON.stringify(s3)); } catch (e2) {}
      return s3;
    }
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function reset() { localStorage.removeItem(KEY); return load(); }

  function money(n) { return Number(n || 0).toLocaleString('ar-EG') + ' ج.م'; }
  function fmtDate(iso) {
    var d = new Date(iso);
    try { return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._tm); t._tm = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function themeById(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return THEMES[THEMES.length - 1];
  }
  function statusClass(s) {
    return s === 'تم التسليم' ? 's-done' : s === 'تم الشحن' ? 's-ship' : s === 'ملغي' ? 's-cancel' : 's-new';
  }

  /* header + faq + mobile menu + reveal */
  function initChrome() {
    var burger = document.querySelector('.burger');
    var menu = document.querySelector('.mobile-menu');
    if (burger && menu) burger.addEventListener('click', function () { menu.classList.toggle('open'); });

    document.querySelectorAll('.q > button').forEach(function (b) {
      b.addEventListener('click', function () {
        var q = b.parentElement;
        var open = q.classList.contains('open');
        q.parentElement.querySelectorAll('.q').forEach(function (x) { x.classList.remove('open'); });
        if (!open) q.classList.add('open');
      });
    });

    // active nav
    var path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('nav.links a, .mobile-menu a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href === path) a.classList.add('active');
    });

    // store name injection
    var d = load();
    document.querySelectorAll('[data-store-name]').forEach(function (el) { el.textContent = d.store.name; });
    document.querySelectorAll('[data-store-slug]').forEach(function (el) { el.textContent = d.store.slug + '.dokkan.store'; });
    document.querySelectorAll('[data-store-initial]').forEach(function (el) { el.textContent = (d.store.name || 'د').trim().charAt(0); });
  }

  window.DK = {
    KEY: KEY, THEMES: THEMES, CATS: CATS,
    load: load, save: save, reset: reset, seed: seed,
    money: money, fmtDate: fmtDate, esc: esc, toast: toast,
    themeById: themeById, statusClass: statusClass
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initChrome);
  else initChrome();
})();
