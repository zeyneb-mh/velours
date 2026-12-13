// Version "lien en ligne" : la base de données intégrée à la page Claude (collections products, promos, orders).
// Si la base n'est pas joignable (visiteur non connecté), la boutique s'affiche en mode démo avec le catalogue local.
import seedProducts from '../data/products.json';
import seedPromos from '../data/promos.json';
import { checkPromo, computeTotals } from '../utils/pricing.js';

let dbPromise = null;
function getDb() {
  if (!dbPromise) {
    const use = window.claude && window.claude.use;
    dbPromise = use
      ? Promise.race([use('db').catch(() => null), new Promise((r) => setTimeout(() => r(null), 10000))])
      : Promise.resolve(null);
  }
  return dbPromise;
}
async function getUser() {
  const use = window.claude && window.claude.use;
  return use ? use('user').catch(() => null) : null;
}
const owners = new Map(); // numéro de commande → document du client
const strip = (d) => ({ id: d.id, ...d.data() });

function saveLocalOrder(order) {
  try {
    const all = JSON.parse(localStorage.getItem('velours-orders-demo') || '[]');
    localStorage.setItem('velours-orders-demo', JSON.stringify([order, ...all].slice(0, 50)));
  } catch {}
}

const api = {
  mode: 'artifact',
  demo: false,
  subscribeProducts(onData, onError) {
    let stop = () => {}, done = false;
    const fallback = () => { if (!done) { done = true; api.demo = true; onData(seedProducts, { demo: true }); } };
    getDb().then((db) => {
      if (!db) return fallback();
      stop = db.collection('products').onSnapshot(
        (snap) => {
          if (snap.empty && snap.metadata.fromCache) return;
          done = true;
          onData(snap.docs.map(strip), { demo: false });
        },
        (e) => { if (!done) fallback(); else onError && onError(e); }
      );
      setTimeout(fallback, 10000);
    });
    return () => stop();
  },
  async checkPromo(code, subtotal) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return { ok: false, message: 'Saisissez un code.' };
    const db = await getDb();
    let promo = null;
    if (db) {
      try { const s = await db.doc('promos/' + code).get(); promo = s.exists ? { code, ...s.data() } : null; }
      catch { promo = seedPromos.find((p) => p.code === code); }
    } else promo = seedPromos.find((p) => p.code === code);
    const r = checkPromo(promo, subtotal);
    return { ...r, promo: r.ok ? promo : null };
  },
  async createOrder({ customer, items, promoCode, payment }) {
    const promo = promoCode ? (await api.checkPromo(promoCode, Infinity)).promo : null;
    const t = computeTotals(items, promo);
    const number = 'VL-' + Date.now().toString(36).toUpperCase().slice(-6);
    const order = {
      number, customer, items, payment, status: 'nouvelle', createdAt: new Date().toISOString(),
      promoCode: t.promoValid ? promo.code : null,
      subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total,
    };
    // chaque client a son propre document orders/<id> qui contient la liste de ses commandes
    const [db, user] = await Promise.all([getDb(), getUser()]);
    const uid = user ? await user.id().catch(() => null) : null;
    if (db && uid) {
      try {
        const ref = db.doc('orders/' + uid);
        const snap = await ref.get();
        const list = snap.exists ? snap.data().list || [] : [];
        await ref.set({ list: [order, ...list] });
        return order;
      } catch {}
    }
    saveLocalOrder(order);
    return { ...order, local: true };
  },

  // --- comptes : sur la page Claude, l'identité est celle du compte Claude ---
  authEnabled: false,
  async me() {
    const [db, user] = await Promise.all([getDb(), getUser()]);
    if (!db || !user) return null;
    try {
      const admin = !!(await user.canEdit());
      return admin ? { name: 'Administrateur', email: '', role: 'admin' } : null;
    } catch { return null; }
  },
  async login() { throw new Error('La connexion client est disponible dans la version complète du site (backend Express).'); },
  async register() { throw new Error('L\'inscription est disponible dans la version complète du site (backend Express).'); },
  logout() {},
  async updateMe(d) { return d; },
  async myOrders() {
    try { return JSON.parse(localStorage.getItem('velours-orders-demo') || '[]'); } catch { return []; }
  },
  async listOrders() {
    const db = await getDb();
    const s = await db.collection('orders').get();
    owners.clear();
    const all = s.docs.flatMap((d) => (d.data().list || []).map((o) => { owners.set(o.number, d.id); return o; }));
    return all.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },
  async updateOrderStatus(number, status) {
    const db = await getDb();
    const ref = db.doc('orders/' + owners.get(number));
    const snap = await ref.get();
    const list = (snap.data().list || []).map((o) => (o.number === number ? { ...o, status } : o));
    await ref.set({ list });
  },
  async saveProduct(p) { const db = await getDb(); const { id, ...rest } = p; await db.doc('products/' + id).set(rest); },
  async deleteProduct(id) { const db = await getDb(); await db.doc('products/' + id).delete(); },
  async listPromos() {
    const db = await getDb();
    const s = await db.collection('promos').get();
    return s.docs.map((d) => ({ code: d.id, ...d.data() }));
  },
  async savePromo(p) { const db = await getDb(); const { code, ...rest } = p; await db.doc('promos/' + code).set(rest); },
  async deletePromo(code) { const db = await getDb(); await db.doc('promos/' + code).delete(); },
};

export default api;
