/* Dokkan API client — talks to the Cloudflare Worker backend (backend/worker.js).
   Set API_BASE once the worker is deployed; while it is empty the site runs in local demo mode. */
(function () {
  'use strict';
  var API_BASE = 'https://dokkan-api.awn-chat-eg.workers.dev';
  var TOKEN_KEY = 'dokkan.token';

  function token() { return localStorage.getItem(TOKEN_KEY) || ''; }
  function setToken(t) { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); }

  async function req(path, method, body) {
    if (!API_BASE) throw new Error('API_NOT_CONFIGURED');
    var res = await fetch(API_BASE + path, {
      method: method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
    var data = null;
    try { data = await res.json(); } catch (e) { data = {}; }
    if (!res.ok) { var err = new Error(data.error || ('HTTP ' + res.status)); err.status = res.status; err.data = data; throw err; }
    return data;
  }

  var api = {
    enabled: function () { return !!API_BASE; },
    base: function () { return API_BASE; },
    token: token, setToken: setToken,
    logout: function () { setToken(''); },

    register: (email, password, name) => req('/api/auth/register', 'POST', { email, password, name }),
    login: (email, password) => req('/api/auth/login', 'POST', { email, password }),
    me: () => req('/api/me'),

    createStore: (data) => req('/api/stores', 'POST', data),
    store: (id) => req('/api/stores/' + id),
    updateStore: (id, data) => req('/api/stores/' + id, 'PATCH', data),
    overview: (id) => req('/api/stores/' + id + '/overview'),

    products: (id) => req('/api/stores/' + id + '/products'),
    addProduct: (id, p) => req('/api/stores/' + id + '/products', 'POST', p),
    updateProduct: (id, pid, p) => req('/api/stores/' + id + '/products/' + pid, 'PATCH', p),
    deleteProduct: (id, pid) => req('/api/stores/' + id + '/products/' + pid, 'DELETE'),

    orders: (id) => req('/api/stores/' + id + '/orders'),
    setOrderStatus: (id, oid, status) => req('/api/stores/' + id + '/orders/' + oid, 'PATCH', { status }),
    deleteOrder: (id, oid) => req('/api/stores/' + id + '/orders/' + oid, 'DELETE'),

    coupons: (id) => req('/api/stores/' + id + '/coupons'),
    addCoupon: (id, c) => req('/api/stores/' + id + '/coupons', 'POST', c),

    addons: (id) => req('/api/stores/' + id + '/addons'),
    setAddon: (id, key, enabled, config) => req('/api/stores/' + id + '/addons/' + key, 'PATCH', { enabled, config }),

    importCatalog: (id, payload) => req('/api/stores/' + id + '/catalog/import', 'POST', payload),
    catalogSources: (id) => req('/api/stores/' + id + '/catalog/sources'),

    importLanding: (id, payload) => req('/api/stores/' + id + '/landing/import', 'POST', payload),
    landingPages: (id) => req('/api/stores/' + id + '/landing'),

    upsells: (id) => req('/api/stores/' + id + '/upsells'),
    addUpsell: (id, u) => req('/api/stores/' + id + '/upsells', 'POST', u),
    deleteUpsell: (id, uid) => req('/api/stores/' + id + '/upsells/' + uid, 'DELETE'),

    managers: (id) => req('/api/stores/' + id + '/managers'),
    addManager: (id, m) => req('/api/stores/' + id + '/managers', 'POST', m),
    removeManager: (id, mid) => req('/api/stores/' + id + '/managers/' + mid, 'DELETE'),

    publicStore: (slug) => req('/api/public/' + slug),
    placeOrder: (slug, payload) => req('/api/public/' + slug + '/orders', 'POST', payload)
  };
  window.DK_API = api;
})();
