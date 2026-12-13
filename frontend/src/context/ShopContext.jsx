import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/index.js';
import { computeTotals } from '../utils/pricing.js';
import { useAuth } from './AuthContext.jsx';

const Shop = createContext(null);
export const useShop = () => useContext(Shop);

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function store(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }

export function ShopProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState('');
  // chaque compte a son propre panier et ses favoris (« invite » quand personne n'est connecté)
  const { user } = useAuth();
  const owner = user?.email || 'invite';
  const [cart, setCart] = useState(() => load('velours-cart:' + owner, []));
  const [favs, setFavs] = useState(() => load('velours-favs:' + owner, []));
  const [cartOwner, setCartOwner] = useState(owner);
  const [promo, setPromo] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState('');

  // abonnement unique au catalogue (base de données ou API)
  useEffect(() => {
    const stop = api.subscribeProducts(
      (list, meta) => { setProducts(list); setDemo(!!meta?.demo); setLoading(false); },
      () => { setError('Le catalogue est momentanément indisponible.'); setLoading(false); }
    );
    return stop;
  }, []);

  // changement de compte : on charge le panier de ce compte ; le panier invité est repris à la connexion d'un client
  useEffect(() => {
    if (owner === cartOwner) return;
    let next = load('velours-cart:' + owner, []);
    if (cartOwner === 'invite' && user?.role !== 'admin' && cart.length) {
      cart.forEach((l) => { if (!next.some((n) => n.productId === l.productId && n.size === l.size && n.color.name === l.color.name)) next = [...next, l]; });
      store('velours-cart:invite', []);
    }
    setCart(next);
    setFavs(load('velours-favs:' + owner, []));
    setCartOwner(owner);
    setCartOpen(false);
  }, [owner]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (owner === cartOwner) store('velours-cart:' + owner, cart); }, [cart, owner, cartOwner]);
  useEffect(() => { if (owner === cartOwner) store('velours-favs:' + owner, favs); }, [favs, owner, cartOwner]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t); }, [toast]);

  const lineKey = (l) => `${l.productId}|${l.color.name}|${l.size}`;

  const value = useMemo(() => {
    const items = cart.map((l) => {
      const p = products.find((x) => x.id === l.productId);
      return p ? { ...l, name: p.name, type: p.type, image: p.image, recolor: p.recolor, colors: p.colors, price: p.price, stock: p.stock } : null;
    }).filter(Boolean);
    const totals = computeTotals(items, promo);
    return {
      products, loading, demo, error, items, totals, promo, favs, cartOpen, toast,
      count: items.reduce((s, i) => s + i.qty, 0),
      isAdmin: user?.role === 'admin', // l'administrateur gère la boutique : pas de panier pour lui
      setCartOpen, setToast, setPromo,
      addToCart(product, color, size, qty = 1) {
        setCart((c) => {
          const line = { productId: product.id, color, size, qty };
          const i = c.findIndex((l) => lineKey(l) === lineKey(line));
          if (i < 0) return [...c, line];
          return c.map((l, j) => (j === i ? { ...l, qty: l.qty + qty } : l));
        });
        setToast(`${product.name} ajouté au panier`);
      },
      setQty(line, qty) {
        setCart((c) => (qty <= 0 ? c.filter((l) => lineKey(l) !== lineKey(line)) : c.map((l) => (lineKey(l) === lineKey(line) ? { ...l, qty } : l))));
      },
      clearCart() { setCart([]); setPromo(null); },
      toggleFav(id) { setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])); },
    };
  }, [products, loading, demo, error, cart, favs, promo, cartOpen, toast, user]);

  return <Shop.Provider value={value}>{children}</Shop.Provider>;
}
