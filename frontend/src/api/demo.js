// Version « lien en ligne » (page Claude) : tout le back-end est simulé dans le navigateur
// (localStorage) pour que n'importe quel visiteur puisse tester le site : inscription, connexion,
// panier, codes promo, commandes et espace administrateur. Les données restent sur l'appareil du visiteur.
import seedProducts from '../data/products.json';
import seedPromos from '../data/promos.json';
import { checkPromo, computeTotals } from '../utils/pricing.js';

const KEY = 'velours-demo-v3'; // changer la version recharge le catalogue
const ADMIN = { name: 'Administrateur', email: 'admin@velours.tn', password: 'admin123', role: 'admin' };

function load() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!s) s = { products: seedProducts, promos: seedPromos, users: [ADMIN], orders: [], session: null };
  return s;
}
let db = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn(db.products));
const pub = (u) => u && { name: u.name, email: u.email, role: u.role, phone: u.phone, address: u.address, city: u.city };
const current = () => db.users.find((u) => u.email === db.session) || null;
const wait = (v) => new Promise((r) => setTimeout(() => r(v), 150));

const api = {
  mode: 'demo',
  authEnabled: true,
  subscribeProducts(onData) { listeners.add(onData); setTimeout(() => onData(db.products), 50); return () => listeners.delete(onData); },
  async checkPromo(code, subtotal) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return { ok: false, message: 'Saisissez un code.' };
    const promo = db.promos.find((p) => p.code === code && p.active !== false);
    const r = checkPromo(promo, subtotal);
    return { ...r, promo: r.ok ? promo : null };
  },
  async createOrder({ customer, items, promoCode, payment }) {
    const promo = promoCode ? db.promos.find((p) => p.code === String(promoCode).toUpperCase()) : null;
    const t = computeTotals(items, promo);
    const order = {
      number: 'VL-' + Date.now().toString(36).toUpperCase().slice(-6), customer, items, payment,
      status: 'nouvelle', createdAt: new Date().toISOString(), user: db.session,
      promoCode: t.promoValid ? promo.code : null, subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total,
    };
    db.orders.unshift(order);
    // le stock baisse comme dans la vraie API
    items.forEach((it) => { const p = db.products.find((x) => x.id === (it.productId || it.id)); if (p) p.stock = Math.max(0, (p.stock || 0) - it.qty); });
    save(); notify();
    return wait(order);
  },

  // --- comptes ---
  async me() { return pub(current()); },
  async login(email, password) {
    const u = db.users.find((x) => x.email === String(email).trim().toLowerCase());
    if (!u || u.password !== password) throw new Error('E-mail ou mot de passe incorrect.');
    db.session = u.email; save(); return wait(pub(u));
  },
  async register(name, email, password) {
    email = String(email).trim().toLowerCase();
    if (db.users.some((u) => u.email === email)) throw new Error('Un compte existe déjà avec cet e-mail.');
    if (String(password).length < 6) throw new Error('Le mot de passe doit contenir au moins 6 caractères.');
    const u = { name, email, password, role: 'client' };
    db.users.push(u); db.session = email; save(); return wait(pub(u));
  },
  logout() { db.session = null; save(); },
  async updateMe(data) { const u = current(); if (u) { Object.assign(u, data); save(); } return pub(u); },
  async myOrders() { return db.orders.filter((o) => o.user && o.user === db.session); },

  // --- administration ---
  async listOrders() { if (current()?.role !== 'admin') throw new Error('Accès réservé'); return db.orders; },
  async updateOrderStatus(number, status) { const o = db.orders.find((x) => x.number === number); if (o) o.status = status; save(); },
  async saveProduct(p) {
    const i = db.products.findIndex((x) => x.id === p.id);
    if (i >= 0) db.products[i] = { ...db.products[i], ...p }; else db.products.unshift(p);
    save(); notify();
  },
  async deleteProduct(id) { db.products = db.products.filter((x) => x.id !== id); save(); notify(); },
  async listPromos() { return db.promos; },
  async savePromo(p) {
    const i = db.promos.findIndex((x) => x.code === p.code);
    if (i >= 0) db.promos[i] = p; else db.promos.push(p);
    save();
  },
  async deletePromo(code) { db.promos = db.promos.filter((x) => x.code !== code); save(); },
};

export default api;
