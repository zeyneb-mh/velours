// Version complète : le front appelle l'API Express (dossier backend/)
// vide en local (proxy Vite) ; en ligne, l'adresse du serveur Render
const BASE = (import.meta.env.VITE_API_URL || '') + '/api';
let token = null;
try { token = localStorage.getItem('velours-token'); } catch {}

async function req(path, options = {}) {
  const res = await fetch(BASE + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Erreur réseau');
  return data;
}

function setToken(t) {
  token = t;
  try { t ? localStorage.setItem('velours-token', t) : localStorage.removeItem('velours-token'); } catch {}
}

const listeners = new Set();
const reloadProducts = () => listeners.forEach((fn) => fn());
const toProduct = ({ slug, _id, __v, createdAt, updatedAt, ...p }) => ({ id: slug, ...p });

export default {
  mode: 'api',
  authEnabled: true,
  // le catalogue est relu après chaque modification faite dans l'administration
  subscribeProducts(onData, onError) {
    const load = () => req('/products').then((list) => onData(list.map(toProduct))).catch(onError);
    listeners.add(load); load();
    return () => listeners.delete(load);
  },
  async checkPromo(code, subtotal) {
    try { return await req('/promos/check', { method: 'POST', body: { code, subtotal } }); }
    catch (e) { return { ok: false, message: e.message }; }
  },
  createOrder: (payload) => req('/orders', { method: 'POST', body: payload }),

  // --- comptes clients et administrateurs ---
  async me() { if (!token) return null; try { return await req('/auth/me'); } catch { setToken(null); return null; } },
  async login(email, password) { const r = await req('/auth/login', { method: 'POST', body: { email, password } }); setToken(r.token); return r.user; },
  async register(name, email, password) { const r = await req('/auth/register', { method: 'POST', body: { name, email, password } }); setToken(r.token); return r.user; },
  logout() { setToken(null); },
  updateMe: (data) => req('/auth/me', { method: 'PUT', body: data }),
  myOrders: () => req('/orders/mine'),

  // --- administration (rôle admin) ---
  listOrders: () => req('/orders'),
  updateOrderStatus: (number, status) => req('/orders/' + number, { method: 'PATCH', body: { status } }),
  async saveProduct(p, isNew) {
    const { id, ...rest } = p;
    const body = { slug: id, ...rest };
    const r = await (isNew ? req('/products', { method: 'POST', body }) : req('/products/' + id, { method: 'PUT', body }));
    reloadProducts(); return r;
  },
  async deleteProduct(id) { await req('/products/' + id, { method: 'DELETE' }); reloadProducts(); },
  listPromos: () => req('/promos'),
  savePromo: (p, isNew) => (isNew ? req('/promos', { method: 'POST', body: p }) : req('/promos/' + p.code, { method: 'PUT', body: p })),
  deletePromo: (code) => req('/promos/' + code, { method: 'DELETE' }),
};
