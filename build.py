# -*- coding: utf-8 -*-
"""Dokkan site builder — writes the static pages into the project root."""
import os, html, json

OUT = os.path.dirname(os.path.abspath(__file__))
SITE = "دكّان"
TAG = "أنشئ متجرك الإلكتروني مجانًا وابدأ البيع خلال دقائق"

NAV = [
    ("index.html", "الرئيسية"),
    ("pricing.html", "الأسعار"),
    ("themes.html", "الثيمات"),
    ("ai.html", "دكّان AI"),
    ("academy.html", "الأكاديمية"),
    ("blog.html", "المدونة"),
]

FAVICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E"
           "%3Crect width='64' height='64' rx='16' fill='%235B3DF5'/%3E"
           "%3Ctext x='32' y='44' font-size='34' font-family='sans-serif' font-weight='bold' "
           "fill='white' text-anchor='middle'%3E%D8%AF%3C/text%3E%3C/svg%3E")


def head(title, desc, active="", bare=False):
    nav_links = "".join(
        '<a href="%s"%s>%s</a>' % (h, ' class="active"' if h == active else "", t) for h, t in NAV
    )
    mobile_links = nav_links + '<a href="login.html">تسجيل الدخول</a><a href="register.html">ابدأ متجرك مجانًا</a>'
    chrome = "" if bare else f"""<div class="topbar">إنشاء المتجر مجاني · <b>4 قروش</b> فقط عن كل طلب · جاهز في أقل من 10 دقائق</div>
<header class="site">
  <div class="wrap nav">
    <a class="brand" href="index.html"><span class="logo">د</span><span>دكّان<small>منصة المتاجر الإلكترونية</small></span></a>
    <nav class="links">{nav_links}</nav>
    <div class="nav-cta">
      <a class="btn btn-ghost btn-sm" href="login.html">تسجيل الدخول</a>
      <a class="btn btn-primary btn-sm" href="register.html">ابدأ متجرك مجانًا</a>
      <button class="burger" aria-label="القائمة">☰</button>
    </div>
  </div>
  <div class="mobile-menu">{mobile_links}</div>
</header>"""
    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#5B3DF5">
<link rel="icon" href="{FAVICON}">
<link rel="stylesheet" href="assets/css/styles.css">
<script src="assets/js/app.js"></script>
</head>
<body>
{chrome}
"""


def foot():
    return """
<footer class="site">
  <div class="wrap">
    <div class="fgrid">
      <div>
        <a class="brand" href="index.html"><span class="logo">د</span><span>دكّان<small>منصة المتاجر الإلكترونية</small></span></a>
        <p class="small" style="margin-top:14px;max-width:320px">المنصة رقم 1 للتجارة الإلكترونية في مصر: متجرك وطلباتك وشحناتك ومدفوعاتك في مكان واحد.</p>
      </div>
      <div>
        <h4>المنصة</h4>
        <a href="index.html">الرئيسية</a>
        <a href="pricing.html">الأسعار</a>
        <a href="themes.html">الثيمات</a>
        <a href="ai.html">دكّان AI</a>
      </div>
      <div>
        <h4>تعلّم</h4>
        <a href="academy.html">الأكاديمية</a>
        <a href="blog.html">المدونة</a>
        <a href="post.html?slug=start-free">كيف تبدأ متجرك مجانًا؟</a>
        <a href="post.html?slug=shipping">ربط شركات الشحن</a>
      </div>
      <div>
        <h4>عن دكّان</h4>
        <a href="about.html">من نحن</a>
        <a href="contact.html">اتصل بنا</a>
        <a href="terms.html">سياسة الاستخدام</a>
        <a href="privacy.html">سياسة الخصوصية</a>
      </div>
    </div>
    <div class="fbottom">
      <span>© 2026 دكّان — كل الحقوق محفوظة.</span>
      <span>نسخة تجريبية كاملة الوظائف · البيانات محفوظة على جهازك فقط</span>
    </div>
  </div>
</footer>
<div id="toast"></div>
</body>
</html>
"""


def write(name, content):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(content)
    print("wrote", name, len(content))


# ------------------------------------------------------------------ HOME
def page_index():
    body = f"""
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <span class="pill">🏆 المنصة رقم 1 للتجارة الإلكترونية في مصر</span>
      <h1 class="display">أنشئ متجرك الإلكتروني <span>مجانًا</span>، وابدأ البيع خلال دقائق</h1>
      <p class="lead">دكّان منصة متكاملة لإنشاء متجر إلكتروني بدون خبرة برمجية: المتجر والطلبات والشحن والدفع في لوحة تحكم واحدة، مع دعم عربي على مدار الساعة ودعم تسويقي لحملاتك.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="register.html">ابدأ متجرك مجانًا</a>
        <a class="btn btn-ghost" href="themes.html">تصفّح القوالب الجاهزة</a>
      </div>
      <div class="hero-note">
        <span><i class="dot"></i> إنشاء المتجر مجاني</span>
        <span><i class="dot"></i> 4 قروش فقط عن كل طلب</span>
        <span><i class="dot"></i> جاهز في أقل من 10 دقائق</span>
      </div>
    </div>
    <div class="mock">
      <div class="mock-top"><i></i><i></i><i></i><span class="mock-url">mystore.dokkan.store</span></div>
      <div class="mock-body">
        <div class="mock-hero">
          <div class="mock-thumb"></div>
          <div class="mock-lines">
            <div class="mock-line w60"></div>
            <div class="mock-line w80"></div>
            <div class="mock-line w40"></div>
          </div>
        </div>
        <div class="mock-row">
          <div class="mock-card"><div class="sq"></div><div class="mock-line w80"></div><div class="mock-line w40"></div></div>
          <div class="mock-card"><div class="sq"></div><div class="mock-line w80"></div><div class="mock-line w40"></div></div>
          <div class="mock-card"><div class="sq"></div><div class="mock-line w80"></div><div class="mock-line w40"></div></div>
        </div>
        <div class="mock-orders">
          <div class="orow"><b>#3965</b><span class="muted">أحمد سمير</span><span class="tag ok">تم الشحن</span><span class="tag info" style="margin-inline-start:auto">جديد</span></div>
          <div class="orow"><b>#3964</b><span class="muted">منى عادل</span><span class="tag warn">قيد التأكيد</span><span class="tag ok" style="margin-inline-start:auto">تم الدفع</span></div>
          <div class="orow"><b>#3963</b><span class="muted">كريم فتحي</span><span class="tag info">جديد</span><span class="tag ok" style="margin-inline-start:auto">COD</span></div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="wrap">
  <div class="stats">
    <div class="stat"><b>أكثر من 150 ألف</b><span>طلب يوميًا على متاجر دكّان</span></div>
    <div class="stat"><b>أكثر من 33%</b><span>من شحنات التجارة الإلكترونية في مصر</span></div>
    <div class="stat"><b>أكثر من 20 ألف</b><span>إعلان نشط على ميتا لمتاجرنا</span></div>
    <div class="stat"><b>أكثر من 200 ألف</b><span>متجر مسجل على المنصة</span></div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <div class="sec-head">
      <h2>لماذا يختار التجار دكّان</h2>
      <p>عشرات الآلاف من التجار يديرون متاجرهم وطلباتهم وشحناتهم ومدفوعاتهم على دكّان، لأنها صُمّمت لتبيع أكثر وتعمل أسرع.</p>
    </div>
    <div class="grid-4">
      <div class="card"><div class="icon">🧩</div><h3>منصة متكاملة</h3><p>المتجر والطلبات والشحن والدفع: كل ما تحتاجه لتبيع، في لوحة تحكم واحدة.</p></div>
      <div class="card"><div class="icon green">💬</div><h3>دعم عربي على مدار الساعة</h3><p>فريق دعم يتحدث لغتك ومستعد لمساعدتك في أي وقت، عبر الهاتف والدردشة.</p></div>
      <div class="card"><div class="icon amber">📈</div><h3>دعم تسويقي للتجار</h3><p>نساعدك في حل مشاكل الحملات الإعلانية والبيكسل حتى تعود مبيعاتك للنمو.</p></div>
      <div class="card"><div class="icon">⚡</div><h3>أعلى معدل تحويل</h3><p>متاجر وصفحات هبوط مصمَّمة للبيع، فيُكمل زوارك الشراء بخطوات أقل.</p></div>
    </div>
  </div>
</section>

<section class="block soft">
  <div class="wrap">
    <div class="sec-head">
      <h2>كيف تنشئ متجرك في 3 خطوات؟</h2>
      <p>لا تحتاج خبرة برمجية ولا مطوّرًا: من التسجيل إلى استقبال أول طلب في أقل من 10 دقائق.</p>
    </div>
    <div class="steps">
      <div class="step"><div class="num">1</div><h3>سجّل حسابك مجانًا</h3><p>أنشئ حسابك واختر اسم متجرك، دون أي تكلفة لإنشاء المتجر ودون اشتراك شهري إلزامي.</p></div>
      <div class="step"><div class="num">2</div><h3>اختر قالبًا وأضف منتجاتك</h3><p>اختر من أكثر من 100 قالب جاهز يناسب نوع منتجاتك، وخصّصه بالسحب والإفلات، ثم أضف منتجاتك وأسعارك.</p></div>
      <div class="step"><div class="num">3</div><h3>اربط الشحن والدفع وابدأ البيع</h3><p>فعّل شركات الشحن وبوابات الدفع والدفع عند الاستلام، وانشر متجرك وابدأ استقبال الطلبات فورًا.</p></div>
    </div>
    <div class="center" style="margin-top:28px"><a class="btn btn-primary" href="register.html">ابدأ متجرك مجانًا</a></div>
  </div>
</section>

<section class="block">
  <div class="wrap grid-2" style="align-items:center">
    <div>
      <span class="pill">نسبة استلام العميل</span>
      <h2 style="font-size:32px;margin:14px 0 10px">اعرف نسبة استلام العميل قبل أن تشحن طلبه</h2>
      <p class="muted">مع الدفع عند الاستلام، يكلّفك كل طلب مرتجع الشحن ذهابًا وإيابًا. لذلك تعرض دكّان بجوار كل طلب نسبة استلام العميل، محسوبة من ملايين الطلبات، لتقلّل المرتجعات وتحمي أرباحك.</p>
      <ul style="display:grid;gap:10px;margin:18px 0">
        <li>✓ <b>نسبة محسوبة من ملايين الطلبات</b> — لا تخمين.</li>
        <li>✓ <b>القرار لك قبل الشحن</b> — أكّد الطلب باتصال أو اطلب عربونًا.</li>
        <li>✓ <b>مرتجعات أقل وشحن لا يضيع</b>.</li>
      </ul>
      <a class="btn btn-primary" href="dashboard.html">شوف لوحة التحكم</a>
    </div>
    <div class="panel" style="margin:0">
      <div class="panel-head"><h3>الطلبات · الدفع عند الاستلام</h3></div>
      <table class="tbl">
        <thead><tr><th>الطلب</th><th>العميل</th><th>نسبة الاستلام</th></tr></thead>
        <tbody>
          <tr><td><b>#3965</b></td><td>أحمد سمير<div class="small muted">0100•••4521</div></td><td><span class="status s-done">مرتفعة 88%</span></td></tr>
          <tr><td><b>#3964</b></td><td>منى عادل<div class="small muted">0112•••7830</div></td><td><span class="status s-ship">متوسطة 62%</span></td></tr>
          <tr><td><b>#3963</b></td><td>كريم فتحي<div class="small muted">0127•••3306</div></td><td><span class="status s-cancel">منخفضة 34%</span></td></tr>
          <tr><td><b>#3962</b></td><td>سارة محمود<div class="small muted">0155•••9142</div></td><td><span class="status s-done">مرتفعة 91%</span></td></tr>
        </tbody>
      </table>
      <div class="panel-body"><p class="small muted">نسبة منخفضة؟ اتصل للتأكيد أو اطلب عربونًا قبل الشحن.</p></div>
    </div>
  </div>
</section>

<section class="block soft">
  <div class="wrap grid-2" style="align-items:center">
    <div class="card" style="padding:0;overflow:hidden">
      <div style="background:linear-gradient(135deg,#5B3DF5,#8B6BFF);color:#fff;padding:26px">
        <h3 style="color:#fff;font-size:20px">دكّان AI</h3>
        <p style="color:#EDE9FF;font-size:14px;margin-top:6px">اكتب اسم المنتج ووصفه، ودكّان يبني صفحة هبوط كاملة في ثواني.</p>
        <div style="margin-top:16px;display:grid;gap:8px">
          <div style="background:rgba(255,255,255,.16);border-radius:10px;height:10px;width:70%"></div>
          <div style="background:rgba(255,255,255,.16);border-radius:10px;height:10px;width:90%"></div>
          <div style="background:rgba(255,255,255,.16);border-radius:10px;height:10px;width:50%"></div>
        </div>
        <a class="btn" href="ai.html" style="background:#fff;color:#5B3DF5;margin-top:18px">جرّب دكّان AI</a>
      </div>
    </div>
    <div>
      <span class="pill">مولّد الصفحات</span>
      <h2 style="font-size:32px;margin:14px 0 10px">صمّم صفحات احترافية بالذكاء الاصطناعي</h2>
      <p class="muted">منصة مدعومة بالذكاء الاصطناعي تقدر تبني لك منتج أو صفحة هبوط كاملة في ثواني: عنوان بيعي، مميزات، سعر، وأزرار شراء — جاهزة للنشر على متجرك.</p>
      <div class="grid-2" style="margin-top:18px">
        <div class="card"><div class="icon">✍️</div><h3 style="font-size:15px">نص بيعي جاهز</h3><p class="small">عنوان ووصف ومميزات بلغة العميل المصري.</p></div>
        <div class="card"><div class="icon green">🚀</div><h3 style="font-size:15px">انشر في ثانية</h3><p class="small">الصفحة تتضاف لمتجرك وتظهر في لوحة التحكم.</p></div>
      </div>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <div class="sec-head">
      <h2>متجرك متصل بكل ما يحتاجه ليبيع ويشحن ويحصّل</h2>
      <p>شركات شحن، بوابات دفع، إعلانات، وGoogle Shopping — كل التكاملات من لوحة واحدة.</p>
    </div>
    <div class="grid-4">
      <div class="card"><div class="icon">🚚</div><h3>أسطول شحن</h3><p>بوسطة · أرامكس · J&T · رابيدو، وأسعار شحن محسوبة تلقائيًا.</p></div>
      <div class="card"><div class="icon green">💳</div><h3>مدفوعات آمنة</h3><p>الدفع عند الاستلام + بوابات إلكترونية (Paymob، Fawry، Kashier).</p></div>
      <div class="card"><div class="icon amber">📣</div><h3>إعلانات</h3><p>Meta Pixel وConversions API وTikTok — تتبّع دقيق للمبيعات.</p></div>
      <div class="card"><div class="icon">🛒</div><h3>Google Shopping</h3><p>اعرض منتجاتك في جوجل وفيسبوك وإنستجرام وتيك توك من نفس الكتالوج.</p></div>
    </div>
  </div>
</section>

<section class="block soft">
  <div class="wrap">
    <div class="sec-head"><h2>إنشاء متجرك الإلكتروني أسهل مما تتوقع</h2><p>باقتان واضحتان بدون مصاريف خفية.</p></div>
    <div class="plans">
      <div class="plan featured">
        <span class="badge">للطلبات الكبيرة</span>
        <h3>الباقة الاحترافية</h3>
        <p class="muted small">ادفع اشتراك شهري بدون أي عمولة على الطلبات.</p>
        <div class="price">$100 <small>/ شهريًا</small></div>
        <ul>
          <li>عدد غير محدود من الطلبات بدون عمولة</li>
          <li>عدد غير محدود من المنتجات</li>
          <li>زيارات غير محدودة</li>
          <li>رابط مباشر للدفع الإلكتروني</li>
          <li>متجرك يظل مفتوحًا حتى لو لم تجدّد</li>
          <li>دعم سريع على مدار الساعة</li>
        </ul>
        <a class="btn btn-primary btn-block" href="pricing.html">اشترك الآن</a>
      </div>
      <div class="plan">
        <h3>الباقة العادية</h3>
        <p class="muted small">ادفع مبلغ رمزي فقط 4 قروش لكل طلب، وابدأ ببيع منتجاتك فورًا.</p>
        <div class="price">$0.04 <small>/ لكل طلب</small></div>
        <ul>
          <li>عدد غير محدود من المنتجات</li>
          <li>عدد غير محدود من الطلبات</li>
          <li>زيارات غير محدودة</li>
          <li>رابط مباشر للدفع الإلكتروني</li>
          <li>متجرك يظل مفتوحًا حتى لو لم تجدّد</li>
          <li>دعم سريع على مدار الساعة</li>
        </ul>
        <a class="btn btn-ghost btn-block" href="register.html">ابدأ مجانًا</a>
      </div>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap">
    <div class="sec-head"><h2>دليلك لإنشاء متجر إلكتروني ناجح</h2><p>مقالات وكورسات مجانية من فريق دكّان.</p></div>
    <div class="grid-3">
      <a class="post-card" href="post.html?slug=cost"><div class="cover" style="background:linear-gradient(135deg,#5B3DF5,#8B6BFF)"></div><div class="body"><div class="meta"><span>التجارة الإلكترونية</span><span>6 دقائق</span></div><h3>كم تكلفة إنشاء متجر إلكتروني في مصر؟</h3><p class="small muted">تفصيل كامل للتكاليف: المنصة، الدومين، الشحن، الإعلانات.</p></div></a>
      <a class="post-card" href="post.html?slug=start-free"><div class="cover" style="background:linear-gradient(135deg,#0EA5E9,#22D3EE)"></div><div class="body"><div class="meta"><span>بناء متجرك</span><span>4 دقائق</span></div><h3>كيف تبدأ متجرك مجانًا وبدون خبرة؟</h3><p class="small muted">خطوة بخطوة من التسجيل لأول طلب.</p></div></a>
      <a class="post-card" href="post.html?slug=shipping"><div class="cover" style="background:linear-gradient(135deg,#F59E0B,#F97316)"></div><div class="body"><div class="meta"><span>الشحن</span><span>5 دقائق</span></div><h3>ربط شركات الشحن بالمتجر</h3><p class="small muted">إزاي تختار شركة الشحن وتحسب تكلفتها.</p></div></a>
    </div>
    <div class="center" style="margin-top:26px"><a class="btn btn-ghost" href="blog.html">كل المقالات</a></div>
  </div>
</section>

<section class="block soft">
  <div class="wrap">
    <div class="sec-head"><h2>هل لا زلت متردّدًا؟</h2><p>أسئلة وأجوبة بسيطة بدون مصطلحات تقنية.</p></div>
    <div class="faq">
      <div class="q"><button>ما وسائل الدفع التي تدعمونها؟ <span class="sign">+</span></button><div class="a">ندعم جميع وسائل الدفع الرئيسية: بطاقات الائتمان، المحافظ الإلكترونية، والدفع عند الاستلام.</div></div>
      <div class="q"><button>هل هناك مصاريف خفية؟ <span class="sign">+</span></button><div class="a">لا. التكاليف واضحة ومعلنة مسبقًا: 4 قروش لكل طلب في الباقة العادية، أو 100 دولار شهريًا بدون عمولة.</div></div>
      <div class="q"><button>هل أحتاج دومين خاص؟ <span class="sign">+</span></button><div class="a">لا. متجرك يبدأ على رابط مجاني (اسمك.dokkan.store)، ويمكنك شراء دومين من أي منصة وربطه بمتجرك بسهولة.</div></div>
      <div class="q"><button>هل يمكنني البيع في أي دولة؟ <span class="sign">+</span></button><div class="a">نعم، المنصة تدعم البيع الدولي مع خيارات شحن متعددة وأسعار بعملات مختلفة.</div></div>
      <div class="q"><button>هل يوجد دعم بالعربية والإنجليزية؟ <span class="sign">+</span></button><div class="a">نعم، فريق الدعم متاح باللغتين على مدار الساعة.</div></div>
    </div>
  </div>
</section>

<section class="block">
  <div class="wrap center">
    <h2 style="font-size:clamp(24px,3.4vw,38px)">متجرك الإلكتروني على بُعد دقائق</h2>
    <p class="muted" style="margin:10px auto 22px;max-width:520px">ابدأ مجانًا، وادفع 4 قروش فقط عن كل طلب. بدون اشتراك شهري إلزامي.</p>
    <a class="btn btn-primary" href="register.html">ابدأ متجرك مجانًا</a>
  </div>
</section>
"""
    return head("دكّان — أنشئ متجرك الإلكتروني مجانًا خلال دقائق", TAG, "index.html") + body + foot()


# ------------------------------------------------------------------ PRICING
def page_pricing():
    body = """
<section class="page-head"><div class="wrap"><h1>الأسعار</h1><p class="muted">إنشاء متجرك الإلكتروني أسهل مما تتوقع — بدون خبرة برمجية أو مطوّر.</p></div></section>
<section class="block"><div class="wrap">
  <div class="plans">
    <div class="plan featured">
      <span class="badge">للطلبات الكبيرة</span>
      <h3>الباقة الاحترافية</h3>
      <p class="muted small">هل تحقق عدد طلبات كبير؟ ادفع اشتراك شهري بدون أي عمولة على الطلبات.</p>
      <div class="price">$100 <small>/ شهريًا</small></div>
      <ul>
        <li>عدد غير محدود من الطلبات بدون عمولة</li>
        <li>عدد غير محدود من المنتجات</li>
        <li>زيارات غير محدودة</li>
        <li>رابط مباشر للدفع الإلكتروني</li>
        <li>متجرك يظل مفتوحًا حتى لو لم تجدّد الاشتراك</li>
        <li>دعم سريع على مدار الساعة</li>
      </ul>
      <a class="btn btn-primary btn-block" href="register.html">اشترك الآن</a>
    </div>
    <div class="plan">
      <h3>الباقة العادية (مجاني)</h3>
      <p class="muted small">ادفع مبلغ رمزي فقط 4 قروش لكل طلب، وابدأ ببيع منتجاتك فورًا.</p>
      <div class="price">$0.04 <small>/ لكل طلب</small></div>
      <ul>
        <li>عدد غير محدود من المنتجات</li>
        <li>عدد غير محدود من الطلبات</li>
        <li>زيارات غير محدودة</li>
        <li>رابط مباشر للدفع الإلكتروني</li>
        <li>متجرك يظل مفتوحًا حتى لو لم تجدّد</li>
        <li>دعم سريع على مدار الساعة</li>
      </ul>
      <a class="btn btn-ghost btn-block" href="register.html">ابدأ مجانًا</a>
    </div>
  </div>
</div></section>

<section class="block soft"><div class="wrap">
  <div class="sec-head"><h2>مقارنة سريعة</h2><p>كل حاجة في الباقتين، والفرق في طريقة الدفع فقط.</p></div>
  <div class="panel" style="max-width:900px;margin:0 auto">
    <table class="tbl">
      <thead><tr><th>الميزة</th><th>الباقة العادية</th><th>الباقة الاحترافية</th></tr></thead>
      <tbody>
        <tr><td>عدد المنتجات</td><td>غير محدود</td><td>غير محدود</td></tr>
        <tr><td>عدد الطلبات</td><td>غير محدود</td><td>غير محدود</td></tr>
        <tr><td>الثيمات الجاهزة</td><td>+100 ثيم</td><td>+100 ثيم</td></tr>
        <tr><td>شركات الشحن</td><td>✓</td><td>✓</td></tr>
        <tr><td>بوابات الدفع + COD</td><td>✓</td><td>✓</td></tr>
        <tr><td>نسبة استلام العميل</td><td>✓</td><td>✓</td></tr>
        <tr><td>دكّان AI</td><td>✓</td><td>✓</td></tr>
        <tr><td>الدعم العربي 24/7</td><td>✓</td><td>✓</td></tr>
        <tr><td>طريقة الدفع</td><td><b>4 قروش / طلب</b></td><td><b>$100 / شهر</b></td></tr>
      </tbody>
    </table>
  </div>
</div></section>

<section class="block"><div class="wrap">
  <div class="sec-head"><h2>الأسئلة الشائعة</h2><p>ما وسائل الدفع التي تدعمونها؟</p></div>
  <div class="faq">
    <div class="q"><button>ما وسائل الدفع التي تدعمونها؟ <span class="sign">+</span></button><div class="a">ندعم جميع وسائل الدفع الرئيسية بما في ذلك بطاقات الائتمان والمحافظ الإلكترونية والدفع عند الاستلام.</div></div>
    <div class="q"><button>ماذا يحدث عند تأخير الدفع؟ <span class="sign">+</span></button><div class="a">عند تأخير الدفع، سيتم إيقاف الخدمات مؤقتًا حتى تجديد الاشتراك. يمكنك استعادة متجرك بالكامل بمجرد التجديد.</div></div>
    <div class="q"><button>هل هناك مصاريف خفية؟ <span class="sign">+</span></button><div class="a">لا، جميع التكاليف واضحة ومعلنة مسبقًا دون أي رسوم خفية.</div></div>
    <div class="q"><button>هل تحتاج دومين؟ <span class="sign">+</span></button><div class="a">نحن لا نوفر دومين لك، لكن يمكنك شراء أي دومين من أي منصة وربطه بمتجرك بكل سهولة.</div></div>
    <div class="q"><button>هل يمكنني البيع في أي دولة؟ <span class="sign">+</span></button><div class="a">نعم، المنصة تدعم البيع الدولي مع خيارات شحن متعددة.</div></div>
    <div class="q"><button>هل يوجد دعم بالعربية والإنجليزية؟ <span class="sign">+</span></button><div class="a">نعم، فريق الدعم متاح باللغتين على مدار الساعة لمساعدتك.</div></div>
  </div>
  <div class="center" style="margin-top:26px"><a class="btn btn-primary" href="register.html">ابدأ متجرك مجانًا</a></div>
</div></section>
"""
    return head("الأسعار — دكّان", "باقتان واضحتان: 4 قروش لكل طلب أو 100 دولار شهريًا بدون عمولة.", "pricing.html") + body + foot()


# ------------------------------------------------------------------ THEMES
THEMES = [
    ("ELITE Fit", "الصحة واللياقة", "#0EA5E9", "#22D3EE", "🏋️"),
    ("Blast Handmade", "الهدايا والهاند ميد", "#F97316", "#FBBF24", "🎁"),
    ("Vantage Electronics", "الإلكترونيات", "#1E293B", "#64748B", "💻"),
    ("Dokkan Bite", "الطعام والمشروبات", "#EF4444", "#F59E0B", "🍔"),
    ("Phoenix Bags", "أحذية وشنط", "#7C3AED", "#EC4899", "👜"),
    ("Nature Handmade", "الهدايا والهاند ميد", "#16A34A", "#84CC16", "🌿"),
    ("Phoenix Sports", "ملابس وأزياء", "#111827", "#4B5563", "👟"),
    ("Hype Electronics", "الإلكترونيات", "#2563EB", "#38BDF8", "🎧"),
    ("Glow Beauty", "مستحضرات تجميل", "#DB2777", "#F9A8D4", "💄"),
    ("Watch Box", "ساعات ونظارات", "#0F172A", "#C8A24A", "⌚"),
    ("Kids World", "مستلزمات الأطفال", "#0EA5E9", "#FDE68A", "🧸"),
    ("Pet Zone", "الحيوانات الأليفة", "#059669", "#FBBF24", "🐾"),
    ("Green House", "الزراعة والحدائق", "#15803D", "#22C55E", "🪴"),
    ("Homey Decor", "الأثاث والديكور", "#B45309", "#FCD34D", "🛋️"),
    ("Scent Lab", "عطور", "#6D28D9", "#A78BFA", "🧴"),
    ("Book Corner", "الكتب", "#334155", "#94A3B8", "📚"),
    ("Auto Parts", "السيارات والإكسسوارات", "#1F2937", "#EF4444", "🚗"),
    ("Jewel House", "إكسسوارات ومجوهرات", "#9D174D", "#FBCFE8", "💎"),
    ("Tool Master", "الأدوات والمعدات", "#B45309", "#78716C", "🔧"),
    ("Digital Store", "المنتجات الرقمية", "#4338CA", "#22D3EE", "💾"),
    ("Kitchen Plus", "المنزل والمطبخ", "#0F766E", "#5EEAD4", "🍳"),
    ("Dokkan General", "متجر عام", "#5B3DF5", "#8B6BFF", "🛍️"),
    ("Sneaker Hub", "أحذية وشنط", "#111827", "#22C55E", "👟"),
    ("Baby Care", "مستحضرات تجميل", "#F472B6", "#FDE68A", "🍼"),
]


def page_themes():
    chips = ['<button class="chip active" data-cat="الكل">الكل</button>']
    cats = []
    for _, c, *_ in THEMES:
        if c not in cats:
            cats.append(c)
    for c in cats:
        chips.append('<button class="chip" data-cat="%s">%s</button>' % (c, c))
    cards = []
    for name, cat, c1, c2, emoji in THEMES:
        cards.append(
            '<article class="theme" data-cat="%s"><div class="shot" style="background:linear-gradient(135deg,%s,%s)"><span>%s %s</span></div>'
            '<div class="meta"><div><b>%s</b><small>%s · مجاني</small></div>'
            '<a class="btn btn-sm btn-ghost" href="register.html">استخدمه</a></div></article>' % (cat, c1, c2, emoji, name, name, cat)
        )
    body = f"""
<section class="page-head"><div class="wrap center">
  <h1>+100 ثيم احترافي</h1>
  <p class="muted">ثيمات جديدة بتصميمات عصرية تساعدك على بدء البيع في دقائق — سريعة ومرنة ومصممة لتحسين تجربة العملاء.</p>
  <div class="stats" style="margin-top:26px">
    <div class="stat"><b>أكثر من 100</b><span>ثيم عصري</span></div>
    <div class="stat"><b>أكثر من 200,000</b><span>متجر مسجل</span></div>
    <div class="stat"><b>أكثر من 300,000</b><span>طلب يوميًا</span></div>
    <div class="stat"><b>24/7</b><span>دعم عربي</span></div>
  </div>
</div></section>
<section class="block"><div class="wrap">
  <div class="chips">{''.join(chips)}</div>
  <div class="theme-grid" id="themeGrid">{''.join(cards)}</div>
  <div class="center" style="margin-top:30px"><a class="btn btn-primary" href="register.html">ابدأ الآن بثيم جاهز</a></div>
</div></section>
<section class="block soft"><div class="wrap">
  <div class="sec-head"><h2>كل ما تحتاجه لنمو متجرك في ثيم واحد</h2><p>أدوات متكاملة تساعدك على إدارة وزيادة عمليات البيع.</p></div>
  <div class="grid-4">
    <div class="card"><div class="icon">🎨</div><h3 style="font-size:16px">تصميم يبرز علامتك</h3><p class="small">تصميمات متنوعة تناسب طبيعة نشاطك.</p></div>
    <div class="card"><div class="icon green">⚡</div><h3 style="font-size:16px">سرعة الوصول للمنتجات</h3><p class="small">مساحات منظمة لعرض منتجاتك بوضوح.</p></div>
    <div class="card"><div class="icon amber">📱</div><h3 style="font-size:16px">تجربة على كل الأجهزة</h3><p class="small">تسوق سريع وسلس على الموبايل والديسكتوب.</p></div>
    <div class="card"><div class="icon">🖼️</div><h3 style="font-size:16px">بنرات جاهزة</h3><p class="small">ابدأ من اليوم الأول ببنرات قابلة للتخصيص.</p></div>
  </div>
</div></section>
<section class="block"><div class="wrap">
  <div class="sec-head"><h2>الأسئلة الشائعة</h2><p>كل ما يخص ثيمات دكّان.</p></div>
  <div class="faq">
    <div class="q"><button>كيف أختار الثيم المناسب لمتجري؟ <span class="sign">+</span></button><div class="a">تصفّح مكتبة الثيمات واختر التصميم الذي يناسب نوع منتجاتك. يمكنك معاينة كل ثيم قبل التفعيل، وتغييره في أي وقت من إعدادات المتجر دون فقدان بياناتك.</div></div>
    <div class="q"><button>هل أحتاج إلى خبرة تقنية؟ <span class="sign">+</span></button><div class="a">لا. الثيمات جاهزة للاستخدام فورًا، ويمكنك تخصيص الألوان والصور والنصوص من لوحة التحكم دون كتابة أكواد.</div></div>
    <div class="q"><button>هل تتوفر تحديثات للثيمات؟ <span class="sign">+</span></button><div class="a">نعم، نُحدّث الثيمات باستمرار لتحسين الأداء والتوافق مع الأجهزة، والتحديثات تُطبَّق تلقائيًا دون التأثير على محتوى متجرك.</div></div>
    <div class="q"><button>هل تغيير الثيم يؤثر على منتجاتي أو طلباتي؟ <span class="sign">+</span></button><div class="a">لا، تغيير الثيم يؤثر على الشكل الخارجي فقط. منتجاتك وطلباتك وإعداداتك وبيانات عملائك تبقى كما هي.</div></div>
  </div>
</div></section>
<script>
document.querySelectorAll('.chip').forEach(function(c){{
  c.addEventListener('click', function(){{
    document.querySelectorAll('.chip').forEach(function(x){{x.classList.remove('active')}});
    c.classList.add('active');
    var cat = c.getAttribute('data-cat');
    document.querySelectorAll('#themeGrid .theme').forEach(function(t){{
      t.style.display = (cat === 'الكل' || t.getAttribute('data-cat') === cat) ? '' : 'none';
    }});
  }});
}});
</script>
"""
    return head("الثيمات — دكّان | أكثر من 100 تصميم جاهز لمتجرك", "أكثر من 100 ثيم احترافي لمتجرك الإلكتروني: سريعة، مرنة، وجاهزة للبيع.", "themes.html") + body + foot()


# ------------------------------------------------------------------ REGISTER
def page_register():
    body = """
<section class="auth-wrap">
  <div class="auth-card" style="max-width:640px">
    <h1>سجّل متجرك مع دكّان</h1>
    <p class="muted small">حوّل فكرتك إلى واقع ملموس اليوم. انضم إلى آلاف التجار الذين بدأوا رحلتهم معنا.</p>
    <div class="wizard-steps"><div class="on"></div><div></div><div></div><div></div></div>

    <form id="regForm" novalidate>
      <div class="step-pane on" data-step="1">
        <h3 style="font-size:17px;margin-bottom:14px">بيانات الحساب</h3>
        <div class="field"><label>الاسم بالكامل</label><input id="rName" placeholder="أحمد الصياد"><div class="err">اكتب اسمك (3 حروف على الأقل)</div></div>
        <div class="field"><label>البريد الإلكتروني</label><input id="rEmail" type="email" placeholder="you@example.com" dir="ltr"><div class="err">بريد إلكتروني غير صحيح</div></div>
        <div class="field"><label>رقم الموبايل</label><input id="rPhone" placeholder="01xxxxxxxxx" dir="ltr"><div class="err">رقم مصري من 11 رقم يبدأ بـ 01</div></div>
        <div class="field"><label>كلمة المرور</label><input id="rPass" type="password" placeholder="8 حروف على الأقل"><div class="err">كلمة المرور 8 حروف على الأقل</div></div>
        <button type="button" class="btn btn-primary btn-block" data-next="1">التالي</button>
      </div>

      <div class="step-pane" data-step="2">
        <h3 style="font-size:17px;margin-bottom:14px">هوية المتجر</h3>
        <div class="field"><label>اسم المتجر</label><input id="rStore" placeholder="متجر أحمد"><div class="err">اكتب اسم المتجر</div></div>
        <div class="field"><label>رابط المتجر</label>
          <div class="input-group"><span class="pre">.dokkan.store</span><input id="rSlug" placeholder="ahmed-store" dir="ltr"></div>
          <div class="hint">يتكوّن من حروف إنجليزية وأرقام وشرطات فقط.</div><div class="err">اكتب رابطًا صحيحًا بالإنجليزي</div>
        </div>
        <div class="field"><label>فئة النشاط</label><select id="rCat"><option>متجر عام</option><option>الإلكترونيات</option><option>ملابس وأزياء</option><option>مستحضرات تجميل</option><option>الصحة واللياقة</option><option>المنزل والمطبخ</option><option>عطور</option><option>أخرى</option></select></div>
        <div class="field"><label>الدولة</label><select id="rCountry"><option>مصر</option><option>المغرب</option><option>الجزائر</option><option>السعودية</option><option>الكويت</option></select></div>
        <div style="display:flex;gap:10px"><button type="button" class="btn btn-ghost" data-prev="2">رجوع</button><button type="button" class="btn btn-primary" style="flex:1" data-next="2">التالي</button></div>
      </div>

      <div class="step-pane" data-step="3">
        <h3 style="font-size:17px;margin-bottom:6px">استكشف الثيمات</h3>
        <p class="muted small" style="margin-bottom:14px">اختر شكل متجرك — تقدر تغيّره في أي وقت من لوحة التحكم.</p>
        <div class="theme-grid" id="regThemes" style="grid-template-columns:repeat(3,1fr)"></div>
        <div style="display:flex;gap:10px;margin-top:16px"><button type="button" class="btn btn-ghost" data-prev="3">رجوع</button><button type="button" class="btn btn-primary" style="flex:1" data-next="3">التالي</button></div>
      </div>

      <div class="step-pane" data-step="4">
        <h3 style="font-size:17px;margin-bottom:14px">إطلاق المتجر</h3>
        <div class="summary" id="regSummary"></div>
        <label class="small" style="display:flex;gap:8px;margin:16px 0"><input type="checkbox" id="rAgree" checked> أوافق على سياسة الاستخدام وسياسة الخصوصية.</label>
        <div style="display:flex;gap:10px"><button type="button" class="btn btn-ghost" data-prev="4">رجوع</button><button type="submit" class="btn btn-primary" style="flex:1">إطلاق المتجر 🚀</button></div>
      </div>
    </form>
  </div>
</section>
<script>
(function(){
  var d = DK.load();
  var step = 1;
  var picked = d.store.theme;
  var grid = document.getElementById('regThemes');
  grid.innerHTML = DK.THEMES.slice(0, 12).map(function(t){
    return '<div class="theme" data-pick="'+t.id+'" style="cursor:pointer"><div class="shot" style="height:96px;background:linear-gradient(135deg,'+t.g[0]+','+t.g[1]+')"><span style="font-size:11px">'+t.emoji+'</span></div><div class="meta" style="padding:8px 10px"><b style="font-size:12px">'+t.name+'</b></div></div>';
  }).join('');
  function paintPick(){ grid.querySelectorAll('[data-pick]').forEach(function(el){ el.style.outline = el.getAttribute('data-pick')===picked ? '3px solid var(--brand)' : 'none'; }); }
  paintPick();
  grid.addEventListener('click', function(e){ var t=e.target.closest('[data-pick]'); if(t){ picked=t.getAttribute('data-pick'); paintPick(); } });

  function show(n){
    step = n;
    document.querySelectorAll('.step-pane').forEach(function(p){ p.classList.toggle('on', Number(p.getAttribute('data-step'))===n); });
    document.querySelectorAll('.wizard-steps div').forEach(function(b,i){ b.classList.toggle('on', i < n); });
    if (n === 4) summary();
  }
  function val(id){ return (document.getElementById(id).value||'').trim(); }
  function bad(id, isBad){ document.getElementById(id).closest('.field').classList.toggle('invalid', isBad); return !isBad; }

  function validate(n){
    var ok = true;
    if (n === 1){
      ok = bad('rName', val('rName').length < 3) && ok;
      ok = bad('rEmail', !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(val('rEmail'))) && ok;
      ok = bad('rPhone', !/^01[0-9]{9}$/.test(val('rPhone').replace(/\\s|-/g,''))) && ok;
      ok = bad('rPass', val('rPass').length < 8) && ok;
    }
    if (n === 2){
      ok = bad('rStore', val('rStore').length < 2) && ok;
      ok = bad('rSlug', !/^[a-z0-9-]{3,}$/.test(val('rSlug').toLowerCase())) && ok;
    }
    return ok;
  }
  function summary(){
    document.getElementById('regSummary').innerHTML =
      '<div class="row"><span>الاسم</span><b>'+DK.esc(val('rName'))+'</b></div>' +
      '<div class="row"><span>البريد</span><b>'+DK.esc(val('rEmail'))+'</b></div>' +
      '<div class="row"><span>المتجر</span><b>'+DK.esc(val('rStore'))+'</b></div>' +
      '<div class="row"><span>الرابط</span><b dir="ltr">'+DK.esc(val('rSlug').toLowerCase())+'.dokkan.store</b></div>' +
      '<div class="row"><span>الفئة</span><b>'+DK.esc(val('rCat'))+'</b></div>' +
      '<div class="row"><span>الثيم</span><b>'+DK.themeById(picked).name+'</b></div>' +
      '<div class="row"><span>الباقة</span><b>مجاني · 4 قروش لكل طلب</b></div>';
  }
  document.querySelectorAll('[data-next]').forEach(function(b){ b.addEventListener('click', function(){ var n=Number(b.getAttribute('data-next')); if(validate(n)) show(n+1); else DK.toast('راجع الحقول المطلوبة'); }); });
  document.querySelectorAll('[data-prev]').forEach(function(b){ b.addEventListener('click', function(){ show(Number(b.getAttribute('data-prev'))-1); }); });

  document.getElementById('regForm').addEventListener('submit', function(e){
    e.preventDefault();
    if (!document.getElementById('rAgree').checked){ DK.toast('لازم توافق على سياسة الاستخدام'); return; }
    var t = DK.themeById(picked);
    d.store = { name: val('rStore'), slug: val('rSlug').toLowerCase(), email: val('rEmail'), phone: val('rPhone'),
                category: val('rCat'), country: val('rCountry'), theme: picked, color: t.g[0], cod: true, createdAt: new Date().toISOString() };
    d.pages = d.pages || [];
    DK.save(d);
    localStorage.setItem('dokkan.session', JSON.stringify({ email: val('rEmail'), at: Date.now() }));
    DK.toast('متجرك اتطلق! بنوديك على لوحة التحكم');
    setTimeout(function(){ location.href = 'dashboard.html'; }, 900);
  });
})();
</script>
"""
    return head("إنشاء متجر — دكّان", "سجّل متجرك على دكّان في 4 خطوات: بيانات الحساب، هوية المتجر، الثيم، الإطلاق.", "") + body + foot()


# ------------------------------------------------------------------ LOGIN
def page_login():
    body = """
<section class="auth-wrap">
  <div class="auth-card" style="max-width:440px">
    <h1>تسجيل الدخول</h1>
    <p class="muted small" style="margin-bottom:20px">ادخل على لوحة تحكم متجرك.</p>
    <form id="loginForm" novalidate>
      <div class="field"><label>البريد الإلكتروني</label><input id="lEmail" type="email" placeholder="you@example.com" dir="ltr" value="ahmedezzatelsayad@gmail.com"><div class="err">بريد إلكتروني غير صحيح</div></div>
      <div class="field"><label>كلمة المرور</label><input id="lPass" type="password" placeholder="••••••••" value="dokkan1234"><div class="err">اكتب كلمة المرور (8 حروف على الأقل)</div></div>
      <button class="btn btn-primary btn-block" type="submit">دخول</button>
      <p class="small muted center" style="margin-top:14px">مفيش حساب؟ <a href="register.html" style="color:var(--brand);font-weight:600">أنشئ متجرك مجانًا</a></p>
      <div class="summary" style="margin-top:18px"><div class="row"><span>نسخة تجريبية</span><b>أي بريد + أي كلمة مرور 8 حروف</b></div></div>
    </form>
  </div>
</section>
<script>
document.getElementById('loginForm').addEventListener('submit', function(e){
  e.preventDefault();
  var email = document.getElementById('lEmail').value.trim();
  var pass = document.getElementById('lPass').value;
  var ok = true;
  if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email)){ document.getElementById('lEmail').closest('.field').classList.add('invalid'); ok=false; }
  else document.getElementById('lEmail').closest('.field').classList.remove('invalid');
  if(pass.length < 8){ document.getElementById('lPass').closest('.field').classList.add('invalid'); ok=false; }
  else document.getElementById('lPass').closest('.field').classList.remove('invalid');
  if(!ok) return;
  localStorage.setItem('dokkan.session', JSON.stringify({email:email, at:Date.now()}));
  DK.toast('أهلًا بيك تاني 👋');
  setTimeout(function(){ location.href='dashboard.html'; }, 600);
});
</script>
"""
    return head("تسجيل الدخول — دكّان", "ادخل على لوحة تحكم متجرك في دكّان.", "") + body + foot()


# ------------------------------------------------------------------ DASHBOARD
def page_dashboard():
    items = [("overview", "📊", "نظرة عامة"), ("orders", "🧾", "الطلبات"), ("products", "📦", "المنتجات"),
             ("customers", "👥", "العملاء"), ("carts", "🛒", "السلات المتروكة"), ("shipping", "🚚", "الشحن والدفع"),
             ("coupons", "🎟️", "الكوبونات"), ("themes", "🎨", "الثيمات"), ("settings", "⚙️", "الإعدادات")]
    nav = "".join('<button data-view="%s"%s><span class="ico">%s</span>%s</button>' % (k, ' class="active"' if k == "overview" else "", i, t) for k, i, t in items)
    body = f"""
<div class="app">
  <aside class="side">
    <a class="brand" href="index.html"><span class="logo">د</span><span>دكّان<small>لوحة التحكم</small></span></a>
    <nav class="snav">{nav}</nav>
    <a class="btn btn-ghost btn-sm" href="store.html" style="margin-top:10px">🌐 افتح المتجر</a>
    <a class="btn btn-ghost btn-sm" href="index.html" style="margin-top:6px">خروج</a>
  </aside>
  <main class="main">
    <div class="appbar">
      <div>
        <h1 id="viewTitle">نظرة عامة</h1>
        <div class="small muted"><b data-store-name>متجر دكّان</b> · <span data-store-slug>mystore.dokkan.store</span></div>
      </div>
      <div class="spacer"></div>
      <span class="status s-new">طلبات جديدة: <b id="newBadge">0</b></span>
      <a class="btn btn-primary btn-sm" href="store.html">معاينة المتجر</a>
    </div>
    <div id="view"></div>
  </main>
</div>
<div class="modal" id="modal"><div class="modal-box" id="modalBox"></div></div>
<script src="assets/js/app.js"></script>
<script src="assets/js/dashboard.js"></script>
"""
    return head("لوحة التحكم — دكّان", "لوحة تحكم متجرك: الطلبات، المنتجات، العملاء، الشحن، والثيمات.", "", bare=True) + body + "</body></html>"


# ------------------------------------------------------------------ STORE
def page_store():
    body = """
<header class="shop-head">
  <div class="wrap shop-nav">
    <a class="brand" href="store.html"><span class="logo" id="shopLogo">د</span><span><span id="shopName">متجر دكّان</span><small id="shopSlug">mystore.dokkan.store</small></span></a>
    <input id="shopSearch" placeholder="ابحث عن منتج…" style="margin-inline-start:auto;max-width:260px;padding:10px 14px;border:1px solid var(--line);border-radius:12px;font-family:inherit">
    <button class="cart-btn" id="openCart">🛒 السلة <span class="cart-count hide" id="cartCount">0</span></button>
  </div>
</header>

<section class="shop-hero">
  <div class="wrap">
    <span class="pill">الدفع عند الاستلام متاح · شحن لكل المحافظات</span>
    <h1 id="shopHeroTitle" style="font-size:clamp(24px,3.2vw,38px);line-height:1.3">أهلًا بك في متجر دكّان</h1>
    <p class="muted" style="margin-top:10px;max-width:560px">منتجات مختارة بعناية، أسعار حقيقية، وشحن سريع. جرّب الشراء بالكامل — الطلب هيظهر في لوحة التحكم فورًا.</p>
    <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">
      <a class="btn btn-primary" href="#products">تسوّق الآن</a>
      <a class="btn btn-ghost" href="dashboard.html">لوحة التحكم</a>
    </div>
  </div>
</section>

<section class="block" id="products">
  <div class="wrap">
    <div class="chips" id="chips"></div>
    <div class="small muted" style="margin-bottom:14px" id="prodCount"></div>
    <div class="prod-grid" id="prodGrid"></div>
  </div>
</section>

<div class="overlay" id="overlay"></div>
<aside class="cart-drawer" id="cartDrawer">
  <div style="display:flex;align-items:center;gap:10px;padding:16px;border-bottom:1px solid var(--line)">
    <h3 style="font-size:17px">سلة المشتريات</h3>
    <button class="btn btn-sm btn-ghost" id="closeCart" style="margin-inline-start:auto">✕</button>
  </div>
  <div class="cart-items" id="cartItems"></div>
  <div class="cart-foot">
    <div class="kv"><span>الإجمالي</span><b id="cartSubtotal">0</b></div>
    <div class="kv"><span>الشحن</span><b id="cartShipping">0</b></div>
    <div class="kv"><span><b>المطلوب</b></span><b id="cartTotal" style="color:var(--brand)">0</b></div>
    <button class="btn btn-primary btn-block" id="toCheckout" style="margin-top:12px">إتمام الطلب</button>
  </div>
</aside>

<div class="modal" id="checkoutModal">
  <div class="modal-box" style="max-width:560px">
    <div style="display:flex;align-items:center"><h3>إتمام الطلب</h3><button class="btn btn-sm btn-ghost" id="closeCheckout" style="margin-inline-start:auto">✕</button></div>
    <form id="checkoutForm" novalidate>
      <div class="grid-2">
        <div class="field"><label>الاسم بالكامل</label><input id="coName" placeholder="أحمد سمير"><div class="err">اكتب اسمك بالكامل</div></div>
        <div class="field"><label>رقم الموبايل</label><input id="coPhone" placeholder="01xxxxxxxxx" dir="ltr"><div class="err">رقم مصري 11 رقم يبدأ بـ 01</div></div>
      </div>
      <div class="field"><label>المحافظة / المدينة</label><input id="coCity" placeholder="الجيزة"><div class="err">اكتب المدينة</div></div>
      <div class="field"><label>العنوان بالتفصيل</label><textarea id="coAddress" rows="2" placeholder="الشارع، رقم العمارة، الدور، علامة مميزة"></textarea><div class="err">اكتب عنوانًا واضحًا (8 حروف على الأقل)</div></div>
      <div class="field"><label>ملاحظات (اختياري)</label><input id="coNotes" placeholder="وقت التسليم المناسب مثلًا"></div>
      <div class="field"><label>كود الخصم</label><div class="input-group"><input id="couponInput" placeholder="DOKKAN10" dir="ltr"><button type="button" class="btn btn-ghost" id="applyCoupon" style="border-radius:0 12px 12px 0">تطبيق</button></div></div>
      <div class="summary" id="coSummary" style="margin-bottom:14px"></div>
      <button class="btn btn-primary btn-block" type="submit">تأكيد الطلب · الدفع عند الاستلام</button>
      <p class="small muted center" style="margin-top:10px">بالضغط على تأكيد الطلب، أنت موافق على سياسة الاستخدام.</p>
    </form>
  </div>
</div>

<div class="modal" id="successBox">
  <div class="modal-box center" style="max-width:420px">
    <div style="font-size:52px">✅</div>
    <h3 style="margin-top:8px">تم استلام طلبك</h3>
    <p class="muted small">رقم الطلب <b id="successCode">#0000</b> · الإجمالي <b id="successTotal">0</b></p>
    <p class="small muted" style="margin-top:8px">هنكلمك لتأكيد الطلب قبل الشحن. الطلب ظهر في لوحة التحكم.</p>
    <div style="display:flex;gap:10px;margin-top:16px">
      <a class="btn btn-primary" style="flex:1" href="dashboard.html">شوفه في لوحة التحكم</a>
      <button class="btn btn-ghost" id="closeSuccess">تمام</button>
    </div>
  </div>
</div>
<script src="assets/js/app.js"></script>
<script src="assets/js/store.js"></script>
"""
    return head("المتجر — دكّان", "متجر دكّان التجريبي: منتجات، سلة، ودفع عند الاستلام.", "", bare=True) + body + "</body></html>"


# ------------------------------------------------------------------ PRODUCT
def page_product():
    body = """
<header class="shop-head">
  <div class="wrap shop-nav">
    <a class="brand" href="store.html"><span class="logo" id="shopLogo">د</span><span><span id="shopName">متجر دكّان</span><small id="shopSlug">mystore.dokkan.store</small></span></a>
    <a class="btn btn-ghost btn-sm" href="store.html" style="margin-inline-start:auto">رجوع للمتجر</a>
    <button class="cart-btn" id="openCart">🛒 السلة <span class="cart-count hide" id="cartCount">0</span></button>
  </div>
</header>
<section class="block"><div class="wrap" id="productBox"></div></section>
<div class="overlay" id="overlay"></div>
<aside class="cart-drawer" id="cartDrawer">
  <div style="display:flex;align-items:center;gap:10px;padding:16px;border-bottom:1px solid var(--line)">
    <h3 style="font-size:17px">سلة المشتريات</h3>
    <button class="btn btn-sm btn-ghost" id="closeCart" style="margin-inline-start:auto">✕</button>
  </div>
  <div class="cart-items" id="cartItems"></div>
  <div class="cart-foot">
    <div class="kv"><span>الإجمالي</span><b id="cartSubtotal">0</b></div>
    <div class="kv"><span>الشحن</span><b id="cartShipping">0</b></div>
    <div class="kv"><span><b>المطلوب</b></span><b id="cartTotal" style="color:var(--brand)">0</b></div>
    <a class="btn btn-primary btn-block" href="store.html" style="margin-top:12px">إتمام الطلب من المتجر</a>
  </div>
</aside>
<div class="modal" id="checkoutModal"><div class="modal-box"><h3>إتمام الطلب</h3><p class="muted small">افتح صفحة المتجر لإتمام الطلب.</p><a class="btn btn-primary" href="store.html">المتجر</a></div></div>
<div class="modal" id="successBox"><div class="modal-box"></div></div>
<script src="assets/js/app.js"></script>
<script src="assets/js/store.js"></script>
"""
    return head("منتج — دكّان", "تفاصيل المنتج في متجر دكّان.", "", bare=True) + body + "</body></html>"


# ------------------------------------------------------------------ AI BUILDER
def page_ai():
    body = """
<section class="page-head"><div class="wrap center">
  <span class="pill">دكّان AI</span>
  <h1 style="margin-top:12px">صمّم صفحة هبوط احترافية في ثواني</h1>
  <p class="muted">اكتب اسم المنتج ووصفه، والمنصة تبني لك صفحة بيع كاملة: عنوان، مميزات، سعر، وأزرار شراء — جاهزة للنشر على متجرك.</p>
</div></section>

<section class="block"><div class="wrap grid-2" style="align-items:start">
  <div class="panel" style="margin:0">
    <div class="panel-head"><h3>بيانات المنتج</h3></div>
    <div class="panel-body">
      <div class="field"><label>اسم المنتج</label><input id="aiName" value="ساعة ذكية Smart Watch Pro"></div>
      <div class="field"><label>وصف قصير</label><textarea id="aiDesc" rows="3">شاشة AMOLED، مقاومة للماء، بطارية 7 أيام، ومكالمات بلوتوث — كل ده بسعر أقل من نص سعر البراندات.</textarea></div>
      <div class="grid-2">
        <div class="field"><label>السعر</label><input id="aiPrice" type="number" value="1450"></div>
        <div class="field"><label>السعر قبل الخصم</label><input id="aiOld" type="number" value="1900"></div>
      </div>
      <div class="field"><label>الجمهور المستهدف</label><select id="aiAudience"><option>شباب مهتم بالتكنولوجيا</option><option>أمهات بتشتري مستلزمات البيت</option><option>رياضيين ولاعبي جيم</option><option>موظفين وعملاء الشركات</option></select></div>
      <button class="btn btn-primary btn-block" id="aiGen">✨ ولّد الصفحة</button>
      <p class="small muted" style="margin-top:10px">المولّد بيشتغل داخل المتصفح بقوالب جاهزة — مفيش سيرفر ومفيش مفاتيح API.</p>
    </div>
  </div>

  <div style="display:grid;place-items:center">
    <div class="phone-frame"><div class="scr" id="aiPreview">
      <div class="ai-out"><h3>صفحتك هتظهر هنا</h3><p>اكتب بيانات المنتج واضغط «ولّد الصفحة».</p></div>
    </div></div>
  </div>
</div></section>

<section class="block soft"><div class="wrap">
  <div class="sec-head"><h2>صفحاتك المولّدة</h2><p>كل صفحة بتتحفظ في متجرك وتظهر في لوحة التحكم.</p></div>
  <div class="ai-list" id="aiList"></div>
</div></section>

<script>
(function(){
  var d = DK.load();
  var name = document.getElementById('aiName'), desc = document.getElementById('aiDesc');
  var price = document.getElementById('aiPrice'), old = document.getElementById('aiOld'), aud = document.getElementById('aiAudience');
  var preview = document.getElementById('aiPreview');

  function build(){
    var n = name.value.trim() || 'منتجك';
    var p = Number(price.value) || 0, o = Number(old.value) || 0;
    var off = o > p ? Math.round((1 - p/o) * 100) : 0;
    var benefits = [
      'شحن سريع لكل محافظات مصر',
      'الدفع عند الاستلام — تستلم وتدفع',
      'استبدال خلال 14 يوم',
      'دعم على واتساب طول اليوم'
    ];
    return '<div class="ai-out"><span style="background:rgba(255,255,255,.2);padding:4px 10px;border-radius:99px;font-size:11px">عرض محدود</span>' +
      '<h3 style="margin-top:10px">'+DK.esc(n)+'</h3>' +
      '<p>'+DK.esc(desc.value.trim().slice(0,120))+'</p>' +
      '<div style="margin-top:14px;font-size:26px;font-weight:700">'+DK.money(p)+(off?' <s style="font-size:14px;opacity:.7;font-weight:400">'+DK.money(o)+'</s>':'')+'</div>' +
      (off?'<div style="font-size:12px;margin-top:4px">وفّر '+off+'% لفترة محدودة</div>':'') +
      '</div>' +
      '<div style="padding:16px">' +
      '<h4 style="font-size:15px;margin-bottom:10px">ليه '+DK.esc(n)+'؟</h4>' +
      benefits.map(function(b){ return '<div style="display:flex;gap:8px;padding:7px 0;font-size:13px"><span style="color:#12B981;font-weight:700">✓</span><span>'+b+'</span></div>'; }).join('') +
      '<div style="background:#F6F7FB;border-radius:12px;padding:12px;margin-top:12px;font-size:12.5px;color:#5A6079">'+DK.esc(aud.value)+' — '+DK.esc(desc.value.trim().slice(0,90))+'</div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:14px">اطلب الآن · الدفع عند الاستلام</button>' +
      '<p style="font-size:11px;color:#5A6079;text-align:center;margin-top:8px">ضمان استبدال 14 يوم · شحن 2-4 أيام</p>' +
      '</div>';
  }
  function renderList(){
    var list = document.getElementById('aiList');
    if (!d.pages || !d.pages.length){ list.innerHTML = '<div class="empty">لسه مفيش صفحات مولّدة. جرّب المولّد فوق.</div>'; return; }
    list.innerHTML = d.pages.map(function(pg){
      return '<div class="ai-item"><div class="mini">📄</div><div style="flex:1"><b>'+DK.esc(pg.title)+'</b><div class="small muted">'+DK.esc(pg.sub)+' · '+DK.money(pg.price)+' · '+DK.fmtDate(pg.createdAt)+'</div></div><span class="status s-done">منشورة</span></div>';
    }).join('');
  }
  document.getElementById('aiGen').addEventListener('click', function(){
    preview.innerHTML = build();
    d.pages = d.pages || [];
    d.pages.unshift({ id: 'pg'+Date.now(), title: name.value.trim() || 'منتج', sub: aud.value, price: Number(price.value)||0, createdAt: new Date().toISOString() });
    DK.save(d); renderList(); DK.toast('الصفحة اتولدت واتحفظت في متجرك');
  });
  renderList();
})();
</script>
"""
    return head("دكّان AI — مولّد صفحات الهبوط", "اكتب بيانات المنتج وولّد صفحة هبوط كاملة في ثواني.", "ai.html") + body + foot()


# ------------------------------------------------------------------ BLOG
POSTS = [
    ("cost", "كم تكلفة إنشاء متجر إلكتروني في مصر؟", "التجارة الإلكترونية", "6 دقائق", "#5B3DF5,#8B6BFF"),
    ("start-free", "كيف تبدأ متجرك مجانًا وبدون خبرة؟", "بناء متجرك من الصفر", "4 دقائق", "#0EA5E9,#22D3EE"),
    ("shipping", "ربط شركات الشحن بالمتجر", "التجارة الإلكترونية", "5 دقائق", "#F59E0B,#F97316"),
    ("payments", "بوابات الدفع والدفع عند الاستلام", "التجارة الإلكترونية", "7 دقائق", "#12B981,#5EEAD4"),
    ("marketing", "التسويق: كيف تجلب عملاءك الأوائل؟", "التسويق", "6 دقائق", "#DB2777,#F9A8D4"),
    ("dropshipping", "متجر دروب شيبينج أو متجر لمنتجاتك؟", "الدروب شيبنج", "5 دقائق", "#7C3AED,#EC4899"),
    ("vs-shopify", "لماذا يختار التجار دكّان بديلًا لشوبيفاي؟", "التجارة الإلكترونية", "8 دقائق", "#1E293B,#64748B"),
    ("seo", "تحسين محركات البحث لمتجرك", "تحسين محركات البحث", "6 دقائق", "#15803D,#22C55E"),
    ("case", "دراسة حالة: متجر وصل لـ 1000 طلب في شهر", "دراسة حالة", "5 دقائق", "#B45309,#FCD34D"),
]


def page_blog():
    cards = "".join(
        '<a class="post-card" href="post.html?slug=%s"><div class="cover" style="background:linear-gradient(135deg,%s)"></div>'
        '<div class="body"><div class="meta"><span>%s</span><span>%s</span></div><h3>%s</h3>'
        '<p class="small muted">مقال من فريق دكّان بيشرح الخطوات العملية بالعربي وبمصطلحات بسيطة.</p>'
        '<span class="small" style="color:var(--brand);font-weight:600;margin-top:auto">اقرأ المقال ←</span></div></a>' % (s, g, c, t, ti)
        for s, ti, c, t, g in POSTS)
    body = f"""
<section class="page-head"><div class="wrap">
  <h1>مدونة دكّان</h1>
  <p class="muted">دليلك لإنشاء متجر إلكتروني ناجح: تكاليف، شحن، دفع، وتسويق — بالعربي وبخطوات واضحة.</p>
</div></section>
<section class="block"><div class="wrap">
  <div class="chips">
    <button class="chip active">الكل</button><button class="chip">التجارة الإلكترونية</button><button class="chip">الدروب شيبنج</button>
    <button class="chip">التسويق</button><button class="chip">بناء متجرك من الصفر</button><button class="chip">تحسين محركات البحث</button><button class="chip">دراسة حالة</button>
  </div>
  <div class="grid-3">{cards}</div>
</div></section>
<section class="block soft"><div class="wrap center">
  <h2 style="font-size:26px">عايز تبدأ بدل ما تقرا؟</h2>
  <p class="muted" style="margin:10px 0 20px">أنشئ متجرك مجانًا في أقل من 10 دقائق.</p>
  <a class="btn btn-primary" href="register.html">ابدأ متجرك مجانًا</a>
</div></section>
"""
    return head("المدونة — دكّان", "مقالات عن إنشاء وإدارة المتاجر الإلكترونية في مصر.", "blog.html") + body + foot()


ARTICLES = {
    "cost": ("كم تكلفة إنشاء متجر إلكتروني في مصر؟", "التجارة الإلكترونية · 6 دقائق", """
<h2>التكلفة الحقيقية مش بس اشتراك المنصة</h2>
<p>كتير من التجار بيحسبوا تكلفة المتجر على إنها «اشتراك شهري» وبس. الحقيقة إن التكلفة الحقيقية بتتكوّن من خمس بنود، وأغلبها متغير مع عدد الطلبات.</p>
<h3>1) المنصة</h3>
<p>في دكّان: الباقة العادية بدون اشتراك شهري و4 قروش لكل طلب، أو الباقة الاحترافية 100 دولار شهريًا بدون عمولة. لو بتعمل 1000 طلب شهريًا، الباقة العادية بتكلفك حوالي 40 دولار — يعني الاحترافية بتوفّر لما تتخطى حدود معينة.</p>
<h3>2) الدومين</h3>
<p>الدومين مش إلزامي في البداية؛ متجرك بيبدأ على رابط مجاني باسمك. لو حبيت دومين خاص، التكلفة عادة بين 10 و20 دولار في السنة.</p>
<h3>3) الشحن</h3>
<p>أكبر بند متغير. تكلفة الشحن في مصر بتتراوح تقريبًا بين 35 و65 جنيه للطلب حسب المحافظة وشركة الشحن، والمرتجع بيكلفك نفس التكلفة تقريبًا — مرة رايح ومرة جاي.</p>
<h3>4) الإعلانات</h3>
<p>تكلفة الطلب من الإعلانات (CPA) بتختلف حسب المنتج والجمهور. ابدأ بميزانية صغيرة، وقيس CPA قبل ما تزوّد.</p>
<h3>5) وقتك</h3>
<p>تجهيز المنتج، تصوير، رد على العملاء، ومتابعة الشحن. ده بند حقيقي حتى لو مش بيدفع فلوس.</p>
<h2>مثال سريع</h2>
<p>متجر بسيط، 300 طلب شهريًا، متوسط سعر 600 جنيه: تكلفة المنصة حوالي 12 دولار، الشحن 45 جنيه للطلب (13,500 جنيه)، وإعلانات بمتوسط 90 جنيه للطلب (27,000 جنيه).</p>
<h2>الخلاصة</h2>
<p>ابدأ صغير، قيس تكلفة الطلب الحقيقية (منتج + شحن + إعلان + منصة)، وقرر بعدها توسّع في أي بند.</p>
"""),
    "start-free": ("كيف تبدأ متجرك مجانًا وبدون خبرة؟", "بناء متجرك من الصفر · 4 دقائق", """
<h2>أربع خطوات من الصفر لأول طلب</h2>
<h3>الخطوة 1: اختار منتج بيسهل شرحه</h3>
<p>أول متجر مش مكان تجربة. اختار منتج واحد أو اتنين، سعرهم في نطاق يقدر العميل يدفعه عند الاستلام بدون تفكير طويل.</p>
<h3>الخطوة 2: سجّل المتجر واختار ثيم</h3>
<p>التسجيل مجاني. اختار اسم قصير وسهل الحفظ، وثيم يناسب فئة المنتج. تقدر تغيّر الثيم في أي وقت من غير ما تفقد بياناتك.</p>
<h3>الخطوة 3: أضف المنتجات بصور وسعر واضح</h3>
<p>صورة واحدة قوية أفضل من عشر صور ضعيفة. اكتب فايدة المنتج في سطرين، وسعر واضح، واذكر إن الدفع عند الاستلام متاح.</p>
<h3>الخطوة 4: فعّل الشحن والدفع وانشر</h3>
<p>اربط شركة شحن، فعّل الدفع عند الاستلام، وابعت رابط المتجر لناس حقيقية. أول 10 طلبات هتعلّمك أكتر من أي كورس.</p>
<h2>أخطاء شائعة في البداية</h2>
<ul><li>تبدأ بعشرة منتجات مختلفة في نفس الوقت.</li><li>تكتب وصف طويل بدون فايدة واضحة.</li><li>تشتري إعلانات قبل ما تتأكد إن صفحة المنتج بتحوّل.</li></ul>
"""),
    "shipping": ("ربط شركات الشحن بالمتجر", "التجارة الإلكترونية · 5 دقائق", """
<h2>إزاي تختار شركة الشحن؟</h2>
<p>ثلاثة معايير: التغطية (بتوصل لكل المحافظات اللي بتبيع فيها؟)، سرعة التحصيل (فلوس الدفع عند الاستلام بتوصلك إمتى؟)، وسعر الشحن والمرتجع.</p>
<h3>مقارنة سريعة</h3>
<ul><li><b>بوسطة:</b> تغطية واسعة وسعر متوسط، مناسبة للبداية.</li><li><b>أرامكس:</b> شبكة قوية وتتبع دقيق، سعر أعلى شوية.</li><li><b>J&amp;T:</b> تسليم سريع في المدن الكبيرة.</li><li><b>رابيدو:</b> ممتازة للقاهرة والجيزة بسعر أقل.</li></ul>
<h2>خطوات الربط</h2>
<ol><li>افتح لوحة التحكم ← الشحن والدفع.</li><li>اختار الشركة واضغط «ربط».</li><li>حدّد سعر الشحن لكل محافظة.</li><li>جرّب طلب تجريبي على عنوانك.</li></ol>
<h2>تقليل المرتجعات</h2>
<p>أكبر سبب لمرتجع الدفع عند الاستلام هو العميل غير الجاد. استخدم نسبة استلام العميل قبل الشحن، وأكّد الطلبات المنخفضة باتصال أو عربون.</p>
"""),
    "payments": ("بوابات الدفع والدفع عند الاستلام", "التجارة الإلكترونية · 7 دقائق", """
<h2>الدفع عند الاستلام: أداة نمو وسيف</h2>
<p>في مصر، الدفع عند الاستلام بيرفع نسبة إتمام الطلب بشكل كبير — لكنه بيحمّلك مخاطر المرتجع وتحصيل الكاش.</p>
<h3>إمتى تضيف بوابة دفع إلكتروني؟</h3>
<p>لما تلاقي عملاء متكررين بيطلوا نفس المنتج، أو منتجات بسعر أعلى. البوابات المتاحة زي Paymob وFawry وKashier بتدعم كارت ومحفظة.</p>
<h3>نصائح عملية</h3>
<ul><li>اعرض الدفع الإلكتروني كخيار تاني، مش بديل.</li><li>اطلب عربون صغير للطلبات عالية القيمة.</li><li>تابع نسبة التحصيل لكل شركة شحن شهريًا.</li></ul>
"""),
    "marketing": ("التسويق: كيف تجلب عملاءك الأوائل؟", "التسويق · 6 دقائق", """
<h2>قبل الإعلان: جهّز الصفحة</h2>
<p>الإعلان بيضاعف اللي موجود. لو صفحة المنتج ضعيفة، الإعلان هيجيب زوار ومش هيبيع.</p>
<h3>أول 50 عميل بدون ميزانية كبيرة</h3>
<ul><li>انشر في جروبات المهتمين بالمنتج (بدون سبام).</li><li>اطلب من أول عملاء راضيين تقييم وصورة.</li><li>اعمل فيديو 20 ثانية للمنتج من إيدك.</li></ul>
<h3>لما تبدأ إعلانات</h3>
<p>ابدأ بميزانية صغيرة، وقيس: تكلفة النقرة، نسبة الإضافة للسلة، وتكلفة الطلب. البيكسل لازم يكون متظبط قبل أول جنيه إعلان.</p>
"""),
    "dropshipping": ("متجر دروب شيبينج أو متجر لمنتجاتك؟", "الدروب شيبنج · 5 دقائق", """
<h2>الفرق باختصار</h2>
<p>الدروب شيبينج: مش بتشتري مخزون، بتبيع وتوصّل للمورد. متجرك الخاص: بتشتري مخزون وبتتحكم في الجودة والتغليف.</p>
<h3>الدروب شيبينج مناسب لو</h3>
<ul><li>عندك ميزانية صغيرة وعايز تجرب منتجات بسرعة.</li><li>مش عايز تخزن بضاعة في البيت.</li></ul>
<h3>متجرك الخاص مناسب لو</h3>
<ul><li>عايز هامش ربح أعلى وتجربة عميل أفضل.</li><li>عندك منتج بتميّز بيه السوق.</li></ul>
<p>كتير من التجار بيبدأوا دروب شيبينج، وبعد ما يلاقوا المنتج الرابح بيحولوه لمخزون خاص.</p>
"""),
    "vs-shopify": ("لماذا يختار التجار دكّان بديلًا لشوبيفاي؟", "التجارة الإلكترونية · 8 دقائق", """
<h2>الفرق مش في الشكل، في السوق</h2>
<p>شوبيفاي منصة عالمية قوية، لكنها مش مبنية على طريقة الشراء في مصر والمنطقة: الدفع عند الاستلام، شركات الشحن المحلية، ونسبة استلام العميل.</p>
<h3>ما يهم التاجر المصري</h3>
<ul><li>دفع بالجنيه وبدون اشتراك شهري إلزامي.</li><li>ربط شركات شحن محلية من لوحة التحكم.</li><li>نسبة استلام العميل قبل الشحن.</li><li>دعم عربي حقيقي على مدار الساعة.</li></ul>
<h2>الخلاصة</h2>
<p>اختار المنصة اللي بتفهم سوقك، وجرّب قبل ما تلتزم.</p>
"""),
    "seo": ("تحسين محركات البحث لمتجرك", "تحسين محركات البحث · 6 دقائق", """
<h2>ثلاث حاجات بتفرق فعلًا</h2>
<h3>1) عنوان صفحة واضح</h3>
<p>اسم المنتج + الفايدة الأساسية. مثال: «ساعة ذكية مقاومة للماء — مكالمات وبطارية 7 أيام».</p>
<h3>2) وصف فيه كلام الناس</h3>
<p>اكتب بالمصطلح اللي العميل بيدور بيه، مش بالمصطلح التقني.</p>
<h3>3) سرعة الصفحة</h3>
<p>صور مضغوطة، وعدد قليل من السكربتات. الصفحة البطيئة بتخسر الزائر قبل ما يشوف المنتج.</p>
"""),
    "case": ("دراسة حالة: متجر وصل لـ 1000 طلب في شهر", "دراسة حالة · 5 دقائق", """
<h2>البداية</h2>
<p>متجر صغير لمنتجات منزلية بدأ بمنتج واحد وسعر 350 جنيه، وبدون ميزانية إعلانات في أول أسبوع.</p>
<h2>اللي اتعمل</h2>
<ul><li>صفحة منتج واحدة قوية بصور حقيقية.</li><li>تأكيد كل طلب قبل الشحن لتقليل المرتجع.</li><li>إعلان واحد بميزانية صغيرة، وتحسينه كل 3 أيام.</li></ul>
<h2>النتيجة</h2>
<p>نسبة مرتجع أقل من المتوسط، وتكلفة طلب انخفضت تدريجيًا مع تحسين الإعلان وصفحة المنتج.</p>
<h2>الدرس</h2>
<p>التحسين المستمر على صفحة واحدة أفضل من إضافة 20 منتج جديد.</p>
"""),
}


def page_post():
    data = json.dumps({k: {"title": v[0], "meta": v[1], "html": v[2]} for k, v in ARTICLES.items()}, ensure_ascii=False)
    body = f"""
<section class="page-head"><div class="wrap">
  <a class="small" href="blog.html" style="color:var(--brand);font-weight:600">← كل المقالات</a>
  <h1 id="postTitle" style="margin-top:12px">المدونة</h1>
  <p class="muted" id="postMeta"></p>
</div></section>
<section class="block"><div class="wrap"><article class="prose" id="postBody"></article>
  <div class="prose" style="margin-top:36px"><div class="card center">
    <h3>جاهز تبدأ متجرك؟</h3><p class="muted small">إنشاء المتجر مجاني · 4 قروش لكل طلب.</p>
    <a class="btn btn-primary" href="register.html" style="margin-top:12px">ابدأ متجرك مجانًا</a>
  </div></div>
</div></section>
<script>
var POSTS = {data};
var slug = new URLSearchParams(location.search).get('slug') || 'cost';
var p = POSTS[slug] || POSTS['cost'];
document.getElementById('postTitle').textContent = p.title;
document.getElementById('postMeta').textContent = p.meta;
document.getElementById('postBody').innerHTML = p.html;
document.title = p.title + ' — دكّان';
</script>
"""
    return head("مقال — دكّان", "مقالات دكّان عن إنشاء وإدارة المتاجر الإلكترونية.", "blog.html") + body + foot()


# ------------------------------------------------------------------ ACADEMY
def page_academy():
    courses = [
        ("بناء متجرك من الصفر", "12 درس · 1 ساعة 40 دقيقة", "#5B3DF5,#8B6BFF", "🎬"),
        ("إدارة الطلبات والشحن", "9 دروس · 55 دقيقة", "#0EA5E9,#22D3EE", "🚚"),
        ("التسويق على فيسبوك وتيك توك", "15 درس · 2 ساعة", "#DB2777,#F9A8D4", "📣"),
        ("الدفع عند الاستلام بدون مرتجعات", "7 دروس · 40 دقيقة", "#F59E0B,#F97316", "💵"),
        ("تصوير المنتجات بالموبايل", "6 دروس · 35 دقيقة", "#12B981,#5EEAD4", "📸"),
        ("تحسين محركات البحث للمتاجر", "8 دروس · 50 دقيقة", "#1E293B,#64748B", "🔍"),
    ]
    cards = "".join(
        '<div class="card" style="padding:0;overflow:hidden"><div style="height:130px;background:linear-gradient(135deg,%s);display:grid;place-items:center;font-size:40px">%s</div>'
        '<div style="padding:18px"><h3 style="font-size:16px">%s</h3><p class="small muted">%s</p>'
        '<button class="btn btn-ghost btn-sm soon" style="margin-top:12px">ابدأ الكورس</button></div></div>' % (g, e, t, m)
        for t, m, g, e in courses)
    body = f"""
<section class="page-head"><div class="wrap center">
  <span class="pill">دكّان أكاديمي</span>
  <h1 style="margin-top:12px">تعلّم التجارة الإلكترونية مجانًا</h1>
  <p class="muted">كورسات عربية عملية من فريق دكّان: من أول منتج لحد إدارة حملاتك الإعلانية.</p>
</div></section>
<section class="block"><div class="wrap">
  <div class="grid-3">{cards}</div>
</div></section>
<section class="block soft"><div class="wrap grid-2" style="align-items:center">
  <div><h2 style="font-size:28px">دعم تسويقي مجاني للتجار</h2>
  <p class="muted" style="margin-top:10px">فريق دكّان بيساعدك في مشاكل الحملات الإعلانية والبيكسل، ويوقف معاك لحد ما مبيعاتك ترجع تنمو — وده جزء من المنصة مش خدمة مدفوعة.</p></div>
  <div class="panel" style="margin:0"><div class="panel-head"><h3>مثال من الدعم</h3></div><div class="panel-body">
    <div class="kv"><span>التاجر</span><b>البيكسل مش بيسجّل المشتريات</b></div>
    <div class="kv"><span>الدعم</span><b>مراجعة الإعدادات + اجتماع 15 دقيقة</b></div>
    <div class="kv"><span>النتيجة</span><b>التتبع رجع يشتغل ✅</b></div>
  </div></div>
</div></section>
<script>document.querySelectorAll('.soon').forEach(function(b){{b.addEventListener('click',function(){{DK.toast('الكورس هيتاح قريبًا');}});}});</script>
"""
    return head("الأكاديمية — دكّان", "كورسات عربية مجانية لإنشاء وإدارة متجر إلكتروني ناجح.", "academy.html") + body + foot()


# ------------------------------------------------------------------ ABOUT / CONTACT / TERMS / PRIVACY
def page_about():
    body = """
<section class="page-head"><div class="wrap"><h1>من نحن</h1><p class="muted">دكّان منصة متكاملة لإنشاء المتاجر الإلكترونية وإدارتها في مصر والمنطقة.</p></div></section>
<section class="block"><div class="wrap prose">
  <h2>فكرتنا</h2>
  <p>بدأنا دكّان من ملاحظة بسيطة: التاجر المصري مش محتاج منصة عالمية معقدة، محتاج أدوات مبنية على طريقة الشراء في سوقه — الدفع عند الاستلام، شركات الشحن المحلية، وعميل بيشتري من الموبايل.</p>
  <h2>اللي بنقدمه</h2>
  <ul>
    <li>متجر إلكتروني كامل بدون خبرة برمجية.</li>
    <li>أكثر من 100 ثيم جاهز قابل للتخصيص.</li>
    <li>ربط شركات الشحن وبوابات الدفع والدفع عند الاستلام.</li>
    <li>نسبة استلام العميل قبل الشحن لتقليل المرتجعات.</li>
    <li>دكّان AI لبناء صفحات الهبوط في ثواني.</li>
    <li>دعم عربي على مدار الساعة ودعم تسويقي للحملات.</li>
  </ul>
  <h2>أرقامنا</h2>
  <p>أكثر من 200 ألف متجر مسجل، وأكثر من 150 ألف طلب يوميًا تمر عبر متاجر دكّان.</p>
  <h2>النسخة التجريبية</h2>
  <p>الموقع اللي بتتصفحه دلوقتي نسخة تجريبية كاملة الوظائف: التسجيل، المتجر، السلة، الدفع عند الاستلام، ولوحة التحكم — وكل البيانات محفوظة على جهازك فقط (localStorage) بدون سيرفر.</p>
</div></section>
"""
    return head("من نحن — دكّان", "دكّان: منصة إنشاء وإدارة المتاجر الإلكترونية في مصر.", "") + body + foot()


def page_contact():
    body = """
<section class="page-head"><div class="wrap"><h1>اتصل بنا</h1><p class="muted">فريق الدعم متاح 24/7 بالعربي والإنجليزي.</p></div></section>
<section class="block"><div class="wrap grid-2" style="align-items:start">
  <div class="panel" style="margin:0"><div class="panel-head"><h3>ابعتلنا رسالة</h3></div><div class="panel-body">
    <form id="contactForm" novalidate>
      <div class="field"><label>الاسم</label><input id="cName" placeholder="اسمك"><div class="err">اكتب اسمك</div></div>
      <div class="field"><label>البريد الإلكتروني</label><input id="cEmail" type="email" placeholder="you@example.com" dir="ltr"><div class="err">بريد غير صحيح</div></div>
      <div class="field"><label>الموضوع</label><select id="cTopic"><option>مشكلة تقنية</option><option>استفسار عن الأسعار</option><option>دعم تسويقي</option><option>اقتراح تطوير</option></select></div>
      <div class="field"><label>الرسالة</label><textarea id="cMsg" rows="4" placeholder="اكتب تفاصيل طلبك"></textarea><div class="err">اكتب رسالتك (10 حروف على الأقل)</div></div>
      <button class="btn btn-primary btn-block" type="submit">إرسال</button>
    </form>
    <div id="cDone" class="hide summary" style="margin-top:14px"></div>
  </div></div>
  <div>
    <div class="card"><div class="icon">💬</div><h3>دردشة حية</h3><p>من 9 صباحًا لـ 12 بالليل، كل يوم.</p></div>
    <div class="card" style="margin-top:14px"><div class="icon green">📞</div><h3>هاتف</h3><p>01000000000 — دعم فني وتجاري.</p></div>
    <div class="card" style="margin-top:14px"><div class="icon amber">✉️</div><h3>بريد</h3><p dir="ltr">support@dokkan.store</p></div>
    <div class="card" style="margin-top:14px"><div class="icon">📍</div><h3>المقر</h3><p>القاهرة، مصر.</p></div>
  </div>
</div></section>
<script>
document.getElementById('contactForm').addEventListener('submit', function(e){
  e.preventDefault();
  var ok = true;
  function chk(id, bad){ var el=document.getElementById(id); el.closest('.field').classList.toggle('invalid', bad); if(bad) ok=false; }
  chk('cName', document.getElementById('cName').value.trim().length < 2);
  chk('cEmail', !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(document.getElementById('cEmail').value.trim()));
  chk('cMsg', document.getElementById('cMsg').value.trim().length < 10);
  if(!ok){ DK.toast('راجع الحقول'); return; }
  var box = document.getElementById('cDone');
  box.classList.remove('hide');
  box.innerHTML = '<div class="row"><span>تم إرسال رسالتك</span><b>رقم التذكرة #' + (1000 + Math.floor(Math.random()*900)) + '</b></div><div class="row"><span>الرد المتوقع</span><b>خلال 24 ساعة</b></div>';
  document.getElementById('contactForm').reset();
  DK.toast('وصلتنا رسالتك ✅');
});
</script>
"""
    return head("اتصل بنا — دكّان", "تواصل مع فريق دعم دكّان على مدار الساعة.", "") + body + foot()


def page_terms():
    body = """
<section class="page-head"><div class="wrap"><h1>سياسة الاستخدام</h1><p class="muted">آخر تحديث: 18 ديسمبر 2026</p></div></section>
<section class="block"><div class="wrap prose">
  <h2>1. قبول الشروط</h2>
  <p>باستخدامك منصة دكّان أو إنشاء متجر عليها، أنت توافق على هذه الشروط. لو مش موافق، من فضلك متستخدمش المنصة.</p>
  <h2>2. الحساب</h2>
  <p>أنت مسؤول عن بيانات حسابك وعن كل نشاط يحدث من خلاله. لازم تكون البيانات اللي بتسجلها صحيحة ومحدّثة.</p>
  <h2>3. المحتوى والمنتجات</h2>
  <p>أنت المسؤول عن قانونية المنتجات اللي بتبيعها وعن دقة أوصافها وأسعارها. يُمنع بيع منتجات مقلدة أو محظورة قانونًا.</p>
  <h2>4. الأسعار والدفع</h2>
  <p>الباقة العادية: 4 قروش لكل طلب. الباقة الاحترافية: 100 دولار شهريًا بدون عمولة على الطلبات. الأسعار معلنة مسبقًا بدون رسوم خفية.</p>
  <h2>5. الشحن والدفع عند الاستلام</h2>
  <p>الشحن يتم عبر شركات شحن خارجية، ومدد التسليم تقديرية. في الدفع عند الاستلام، التحصيل بيتم عبر شركة الشحن وفق شروطها.</p>
  <h2>6. إيقاف الخدمة</h2>
  <p>يمكننا إيقاف أو تعليق حساب يخالف هذه الشروط أو يستخدم المنصة في نشاط غير قانوني.</p>
  <h2>7. حدود المسؤولية</h2>
  <p>المنصة تُقدَّم «كما هي». مش مسؤولين عن خسائر غير مباشرة ناتجة عن انقطاع الخدمة أو تأخر شركات الشحن.</p>
  <h2>8. تعديل الشروط</h2>
  <p>قد نحدّث هذه الشروط، وسنشر أي تغيير مهم على هذه الصفحة.</p>
  <div class="card" style="margin-top:24px"><b>ملاحظة:</b> <span class="muted small">هذه نسخة تجريبية من الموقع، والصفحة نموذج توضيحي لسياسة الاستخدام وليست استشارة قانونية.</span></div>
</div></section>
"""
    return head("سياسة الاستخدام — دكّان", "شروط استخدام منصة دكّان.", "") + body + foot()


def page_privacy():
    body = """
<section class="page-head"><div class="wrap"><h1>سياسة الخصوصية</h1><p class="muted">آخر تحديث: 18 ديسمبر 2026</p></div></section>
<section class="block"><div class="wrap prose">
  <h2>1. البيانات اللي بنجمعها</h2>
  <p>بيانات الحساب (الاسم، البريد، الموبايل)، بيانات المتجر (الاسم، الرابط، الفئة)، وبيانات الطلبات (اسم العميل، رقمه، عنوانه، والمنتجات).</p>
  <h2>2. فين بتتخزن في النسخة التجريبية</h2>
  <p>في هذه النسخة التجريبية، كل البيانات بتتخزن محليًا في متصفحك (localStorage). مفيش سيرفر بيستقبل بياناتك، ومفيش أي بيانات بتتبعت لأي جهة خارجية.</p>
  <h2>3. استخدام البيانات</h2>
  <p>تُستخدم البيانات لتشغيل متجرك: عرض المنتجات، استقبال الطلبات، وتقارير المبيعات داخل لوحة التحكم.</p>
  <h2>4. المشاركة مع أطراف ثالثة</h2>
  <p>في النسخة الكاملة، بنشارك أقل قدر لازم من بيانات الشحن مع شركة الشحن اللي تختارها، وبيانات الدفع مع بوابة الدفع. مش بنبيع بياناتك.</p>
  <h2>5. الكوكيز</h2>
  <p>بنستخدم التخزين المحلي لحفظ حالة السلة وجلسة الدخول التجريبية فقط.</p>
  <h2>6. حقوقك</h2>
  <p>تقدر تحذف بياناتك في أي وقت من إعدادات لوحة التحكم («إعادة تعيين البيانات التجريبية») أو بمسح بيانات المتصفح.</p>
  <h2>7. التواصل</h2>
  <p>لأي سؤال عن الخصوصية: <span dir="ltr">privacy@dokkan.store</span></p>
</div></section>
"""
    return head("سياسة الخصوصية — دكّان", "كيف نتعامل مع بياناتك في دكّان.", "") + body + foot()


def main():
    pages = {
        "index.html": page_index(),
        "pricing.html": page_pricing(),
        "themes.html": page_themes(),
        "register.html": page_register(),
        "login.html": page_login(),
        "dashboard.html": page_dashboard(),
        "store.html": page_store(),
        "product.html": page_product(),
        "ai.html": page_ai(),
        "blog.html": page_blog(),
        "post.html": page_post(),
        "academy.html": page_academy(),
        "about.html": page_about(),
        "contact.html": page_contact(),
        "terms.html": page_terms(),
        "privacy.html": page_privacy(),
    }
    for name, content in pages.items():
        write(name, content)


if __name__ == "__main__":
    main()
