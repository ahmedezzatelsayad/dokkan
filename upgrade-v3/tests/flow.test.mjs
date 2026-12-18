import assert from 'node:assert/strict';
const base = process.env.BASE || 'http://localhost:8791';
async function call(path, method='GET', body, token, headers={}) {
  const r = await fetch(base+path,{method,headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{}),...headers},body:body?JSON.stringify(body):undefined});
  return {status:r.status,data:await r.json().catch(()=>({}))};
}
const email = `merchant-${Date.now()}@example.com`;
let r = await call('/api/health'); assert.equal(r.data.pricing.annual_orders_egp,250); assert.equal(r.data.pricing.per_order_commission,0);
r = await call('/api/auth/register','POST',{name:'تاجر اختبار',email,password:'password123'}); assert.equal(r.status,201); const token=r.data.token;
const slug='store-'+Date.now();
r = await call('/api/stores','POST',{name:'متجر الاختبار',slug},token); assert.equal(r.status,201); const store=r.data.store; assert.equal(store.orders.active,false);
r = await call(`/api/stores/${store.id}/products`,'POST',{name:'منتج اختبار',price:300,description:'وصف'},token); assert.equal(r.status,201); const product=r.data.product;
r = await call(`/api/public/${slug}/events`,'POST',{event_name:'PageView',event_id:'pv-1',source_url:base+'/'}); assert.equal(r.data.ok,true);
r = await call(`/api/public/${slug}/events`,'POST',{event_name:'PageView',event_id:'pv-1'}); assert.equal(r.data.duplicate,true);
r = await call(`/api/public/${slug}/orders`,'POST',{customer:'عميل',phone:'01012345678',city:'الجيزة',address:'عنوان كامل للاختبار',items:[{id:product.id,qty:2}]});
assert.equal(r.status,402); assert.equal(r.data.code,'ORDERS_NOT_ACTIVE');
r = await call(`/api/stores/${store.id}/meta`,'PATCH',{pixel_id:'123456789012345',ad_account_id:'987654321',capi_token:'TEST_TOKEN_NOT_REAL',test_event_code:'TEST12345'},token);
assert.equal(r.data.meta.capi_configured,true); assert.equal(JSON.stringify(r.data).includes('TEST_TOKEN_NOT_REAL'),false);
r = await call(`/api/stores/${store.id}/wallet/checkout`,'POST',{method:'egypt_wallet'},token); assert.equal(r.status,201); assert.equal(r.data.payment.amount,250);
const paymentId=r.data.payment.id;
r = await call(`/api/stores/${store.id}/wallet/payments/${paymentId}/confirm-test`,'POST',{},token); assert.equal(r.data.activation.active,true);
r = await call(`/api/public/${slug}/orders`,'POST',{customer:'عميل',phone:'01012345678',city:'الجيزة',address:'عنوان كامل للاختبار',items:[{id:product.id,qty:2}],event_id:'purchase-test-1'});
assert.equal(r.status,201); assert.equal(r.data.order.total,645); assert.equal(r.data.meta_event.capi,'queued_test_mode');
r = await call(`/api/stores/${store.id}/api-keys`,'POST',{name:'Agent'},token); assert.equal(r.status,201); const key=r.data.api_key;
r = await call(`/api/stores/${store.id}/orders`,'GET',null,null,{'x-api-key':key}); assert.equal(r.data.orders.length,1);
r = await call(`/api/stores/${store.id}/overview`,'GET',null,token); assert.equal(r.data.kpi.orders,1); assert.equal(r.data.funnel.Purchase,1); assert.equal(r.data.funnel.PageView,1);
r = await call(`/api/stores/${store.id}/customers`,'GET',null,token); assert.equal(r.data.customers[0].orders,1);
console.log('PASS dokkan-v3 flows: free store, 402 before activation, Meta config without token leak, 250 EGP annual activation, order, Purchase event, API key, overview, customers');
