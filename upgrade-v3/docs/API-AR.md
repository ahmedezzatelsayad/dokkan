# Dokkan v3 API

Base محلي: `http://localhost:8791`

## عام

```text
GET  /api/health
POST /api/auth/register
POST /api/auth/login
GET  /api/me                         Bearer JWT
POST /api/stores                     Bearer JWT — إنشاء متجر مجانًا
GET  /api/public/:slug
POST /api/public/:slug/events
POST /api/public/:slug/orders        402 قبل التفعيل السنوي
```

## التاجر

```text
GET   /api/stores/:id/overview
GET   /api/stores/:id/products
POST  /api/stores/:id/products
PATCH /api/stores/:id/products/:pid
DELETE/api/stores/:id/products/:pid
GET   /api/stores/:id/orders
PATCH /api/stores/:id/orders/:oid
GET   /api/stores/:id/customers
GET   /api/stores/:id/wallet
POST  /api/stores/:id/wallet/checkout       {method: egypt_wallet|paypal}
POST  /api/stores/:id/wallet/payments/:id/confirm-test   test mode فقط
GET   /api/stores/:id/meta
PATCH /api/stores/:id/meta                  pixel_id, ad_account_id, capi_token, test_event_code
POST  /api/stores/:id/meta/test-event
GET   /api/stores/:id/analytics
GET   /api/stores/:id/api-keys
POST  /api/stores/:id/api-keys
DELETE/api/stores/:id/api-keys/:kid
```

مفتاح API يُرسل في `x-api-key` لقراءة/إدارة متجر واحد. لا تضعه في كود المتصفح.

## حدث Meta

```json
{
  "event_name": "AddToCart",
  "event_id": "uuid-unique-per-action",
  "value": 300,
  "currency": "EGP",
  "content_ids": ["prd_..."],
  "source_url": "https://store.example/product",
  "fbp": "fb.1...",
  "fbc": "fb.1..."
}
```

استخدم نفس `event_id` في Pixel بالمتصفح وCAPI بالسيرفر حتى تدمج Meta النسختين. حدث Purchase يُنشأ تلقائيًا عند قبول الطلب.

## التسعير في العقد

```json
{"store_creation":0,"annual_orders_egp":250,"annual_orders_usd":5,"per_order_commission":0}
```
