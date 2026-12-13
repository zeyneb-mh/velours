import { useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import ProductImage from './ProductImage.jsx';
import { money } from '../utils/format.js';
import { FREE_SHIPPING_FROM } from '../utils/pricing.js';

export default function CartDrawer() {
  const { items, totals, cartOpen, setCartOpen, setQty, isAdmin } = useShop();
  const nav = useNavigate();
  const left = FREE_SHIPPING_FROM - totals.subtotal;
  if (isAdmin) return null; // pas de panier dans l'espace administrateur
  return (
    <>
      <div className={cartOpen ? 'overlay on' : 'overlay'} onClick={() => setCartOpen(false)} />
      <aside className={cartOpen ? 'drawer on' : 'drawer'} aria-label="Panier" aria-hidden={!cartOpen}>
        <div className="drawer-h">
          <h3>Panier ({items.reduce((s, i) => s + i.qty, 0)})</h3>
          <button className="icon-btn" onClick={() => setCartOpen(false)} aria-label="Fermer">✕</button>
        </div>
        {items.length === 0 ? (
          <div className="drawer-empty">
            <p>Votre panier est vide.</p>
            <button className="btn" onClick={() => { setCartOpen(false); nav('/nouveautes'); }}>Voir les nouveautés</button>
          </div>
        ) : (
          <>
            <div className="ship-bar">
              {left > 0 ? <>Plus que <b>{money(left)}</b> pour la livraison offerte</> : <b>Livraison offerte</b>}
              <div className="ship-track"><i style={{ width: Math.min(100, (totals.subtotal / FREE_SHIPPING_FROM) * 100) + '%' }} /></div>
            </div>
            <div className="drawer-list">
              {items.map((it) => (
                <div className="line" key={it.productId + it.color.name + it.size}>
                  <ProductImage product={it} color={it.color} width={160} size={72} />
                  <div className="line-info">
                    <b>{it.name}</b>
                    <span>{it.color.name} · Taille {it.size}</span>
                    <div className="qty">
                      <button onClick={() => setQty(it, it.qty - 1)} aria-label="Diminuer">−</button>
                      <span>{it.qty}</span>
                      <button onClick={() => setQty(it, it.qty + 1)} aria-label="Augmenter">+</button>
                    </div>
                  </div>
                  <span className="money">{money(it.price * it.qty)}</span>
                </div>
              ))}
            </div>
            <div className="drawer-f">
              <div className="row"><span>Sous-total</span><b className="money">{money(totals.subtotal)}</b></div>
              <button className="btn full" onClick={() => { setCartOpen(false); nav('/commande'); }}>Passer la commande</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
