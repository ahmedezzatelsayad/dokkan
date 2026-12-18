# دكّان — Dokkan

منصة إنشاء وإدارة المتاجر الإلكترونية: موقع كامل + **باك اند حقيقي** (API + قاعدة بيانات + مصادقة + صلاحيات متجر).

## اللينكات
- الموقع: https://ahmedezzatelsayad.github.io/dokkan/
- الـAPI: https://dokkan-api.awn-chat-eg.workers.dev

## الباك اند (`backend/`)
- **Cloudflare Worker** (`worker.js`) + **D1 (SQLite)** — `schema.sql`.
- **مصادقة:** تسجيل/دخول بكلمة مرور مشفّرة PBKDF2-SHA256 (60k iterations) + JWT (HS256) صالح 30 يوم.
- **تعدد متاجر وصلاحيات:** كل مستخدم بيملك متاجر، وكل متجر ليه `members` بأدوار وصلاحيات (`orders`, `products`, `marketing`, `pages`, `all`).
- **الطلبات:** الحساب كله في السيرفر — السعر من الداتابيز، الكوبون، الأبسيل، الشحن، ورقم الطلب.
- **الإضافات مبنية فعليًا:**
  - استيراد صفحات الهبوط (`/landing/import`) → صفحة + منتج.
  - Easy Catalog (`/catalog/import` + `/catalog/sources`) → استيراد كتالوج + سجل مصادر.
  - Upsell (`/upsells`) → `percent_off` / `free_item` بيتطبقوا على حساب الطلب.
  - مدراء المتجر (`/managers`) → دعوة بالإيميل + ربطها بحساب موجود + صلاحيات.

### الـEndpoints
```
POST /api/auth/register | /api/auth/login
GET  /api/me
POST /api/stores
GET  /api/stores/:id            (+ /overview)
GET|POST /api/stores/:id/products        PATCH|DELETE /products/:pid
GET  /api/stores/:id/orders              PATCH|DELETE /orders/:oid
GET|POST /api/stores/:id/coupons
GET|PATCH /api/stores/:id/addons[/:key]
POST /api/stores/:id/catalog/import      GET /catalog/sources
POST /api/stores/:id/landing/import      GET /landing
GET|POST /api/stores/:id/upsells         DELETE /upsells/:id
GET|POST /api/stores/:id/managers        DELETE /managers/:id
GET  /api/public/:slug
POST /api/public/:slug/orders
```

## الفرونت
ثابت (HTML/CSS/JS بدون build) على GitHub Pages، وبيتكلم مع الـAPI عبر `assets/js/api.js`:
- `register.html` — معالج 4 خطوات: حساب → هوية المتجر → الثيم → إطلاق (بيعمل يوزر + متجر فعليًا).
- `login.html` — دخول بـJWT.
- `dashboard.html` — نظرة عامة، الطلبات (تغيير حالة/حذف)، المنتجات (CRUD)، العملاء، الإضافات، Easy Catalog، صفحات الهبوط، Upsell، المدراء، الإعدادات.
- `store.html?store=<slug>` — واجهة المتجر العامة: منتجات، بحث، فلترة، سلة، كوبون، دفع عند الاستلام، وإنشاء طلب حقيقي.

## تشغيل محلي
```bash
python3 -m http.server 8080   # الفرونت
# الباك اند: wrangler deploy (backend/wrangler.toml)
```
