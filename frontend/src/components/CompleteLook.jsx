import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import ProductImage, { sized } from './ProductImage.jsx';
import { money } from '../utils/format.js';
import { LOOKS } from '../data/looks.js';

/** Taille proposée par défaut : M si elle existe, sinon la taille du milieu. */
const defaultSize = (p) => (p.sizes.includes('M') ? 'M' : p.sizes[Math.floor(p.sizes.length / 2)]);

/**
 * « Complète le look » : la tenue complète qui contient l'article affiché,
 * avec la photo d'ambiance puis chaque article de la tenue, son prix et un bouton d'ajout.
 */
export default function CompleteLook({ product }) {
  const { products, addToCart, setCartOpen, isAdmin } = useShop();
  const looks = useMemo(() => LOOKS.filter((l) => l.items.includes(product.id)), [product.id]);
  const [idx, setIdx] = useState(0);
  const [sizes, setSizes] = useState({});
  const [added, setAdded] = useState('');
  if (!looks.length) return null;

  const look = looks[Math.min(idx, looks.length - 1)];
  const items = look.items.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const others = items.filter((p) => p.id !== product.id);
  const total = items.reduce((s, p) => s + p.price, 0);
  const sizeOf = (p) => sizes[p.id] || defaultSize(p);

  const addOne = (p) => { addToCart(p, p.colors[0], sizeOf(p), 1); setAdded(p.id); setTimeout(() => setAdded(''), 1500); };
  const addAll = () => { items.forEach((p) => addToCart(p, p.colors[0], sizeOf(p), 1)); setCartOpen(true); };

  return (
    <section className="block look">
      <div className="block-h">
        <h2>Complète le look</h2>
        {looks.length > 1 && (
          <div className="look-tabs">
            {looks.map((l, i) => <button key={l.id} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)}>{l.name}</button>)}
          </div>
        )}
      </div>
      <div className="look-grid">
        <figure className="look-photo">
          <img src={sized(look.image, 900)} alt={'Look ' + look.name} loading="lazy" />
          <figcaption>{look.name} · {items.length} articles</figcaption>
        </figure>
        <div className="look-items">
          {[product, ...others].map((p) => (
            <div key={p.id} className={'look-item' + (p.id === product.id ? ' current' : '')}>
              <Link to={'/produit/' + p.id} className="look-thumb"><ProductImage product={p} width={200} /></Link>
              <div className="look-info">
                <Link to={'/produit/' + p.id} className="look-name">{p.name}</Link>
                <span className="look-price">{money(p.price)}{p.oldPrice && <s> {money(p.oldPrice)}</s>}</span>
                {p.id === product.id ? <small className="muted">Article affiché</small> : isAdmin ? null : (
                  <div className="look-actions">
                    <select value={sizeOf(p)} onChange={(e) => setSizes({ ...sizes, [p.id]: e.target.value })} aria-label={'Taille ' + p.name}>
                      {p.sizes.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <button className="btn sm" onClick={() => addOne(p)}>{added === p.id ? 'Ajouté ✓' : 'Ajouter'}</button>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div className="look-total">
            <span>Le look complet</span>
            <strong>{money(total)}</strong>
          </div>
          {!isAdmin && <button className="btn full" onClick={addAll}>Ajouter tout le look au panier</button>}
        </div>
      </div>
    </section>
  );
}
