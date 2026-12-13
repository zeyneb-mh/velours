import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import ProductCard from '../components/ProductCard.jsx';
import CompleteLook from '../components/CompleteLook.jsx';
import { money, TYPES } from '../utils/format.js';

export default function Product() {
  const { id } = useParams();
  const { products, loading, addToCart, favs, toggleFav, setCartOpen, isAdmin } = useShop();
  const p = products.find((x) => x.id === id);
  const [color, setColor] = useState(null);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0); // photo affichée dans la galerie
  const [err, setErr] = useState('');

  useEffect(() => { setColor(null); setSize(''); setQty(1); setErr(''); setShot(0); window.scrollTo(0, 0); }, [id]);

  if (loading) return <div className="wrap page-pad"><div className="skeleton tall" /></div>;
  if (!p) return <div className="wrap page-pad empty"><h1>Article introuvable</h1><Link className="btn" to="/">Retour à l'accueil</Link></div>;

  const c = color || p.colors[0];
  // galerie : photos de l'article seul (recolorées si besoin), puis photos portées
  const alone = p.recolor ? [p.image, ...(p.images || [])] : [c.image || p.image, ...(c.images || [])];
  const gallery = [...alone.filter(Boolean).map((src) => ({ src })), ...(p.worn || []).map((src) => ({ src, worn: true }))];
  const current = gallery[Math.min(shot, gallery.length - 1)] || { src: p.image };
  const pick = (x) => { setColor(x); setShot(0); };
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const similar = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const add = () => {
    if (!size) return setErr('Choisissez une taille.');
    addToCart(p, c, size, qty); setCartOpen(true);
  };

  return (
    <div className="wrap page-pad">
      <nav className="crumbs"><Link to="/">Accueil</Link> / <Link to={'/' + p.category}>{p.category}</Link> / {p.name}</nav>
      <div className="pdp">
        <div className="pdp-gallery">
          <div className="pdp-stage">
            <ProductImage product={p} color={c} src={current.src} worn={current.worn} width={1000} className="pdp-main" full />
            {current.worn && <span className="worn-tag">Porté{p.recolor ? ' · coloris ' + p.colors[0].name.toLowerCase() : ''}</span>}
            {gallery.length > 1 && (
              <>
                <button className="nav prev" onClick={() => setShot((shot - 1 + gallery.length) % gallery.length)} aria-label="Photo précédente">‹</button>
                <button className="nav next" onClick={() => setShot((shot + 1) % gallery.length)} aria-label="Photo suivante">›</button>
                <span className="count">{shot + 1} / {gallery.length}</span>
              </>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="pdp-thumbs">
              {gallery.map((g, i) => (
                <button key={g.src + i} className={i === shot ? 'on' : ''} onClick={() => setShot(i)} aria-label={(g.worn ? 'Photo portée ' : 'Photo ') + (i + 1)}>
                  <ProductImage product={p} color={c} src={g.src} worn={g.worn} width={160} />
                  {g.worn && <small className="thumb-label">Porté</small>}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="pdp-info">
          {p.isNew && <span className="tag">Nouveau</span>}
          <h1>{p.name}</h1>
          <div className="prices big">
            <span className={off ? 'price red' : 'price'}>{money(p.price)}</span>
            {off > 0 && <><s>{money(p.oldPrice)}</s><span className="tag red">−{off} %</span></>}
          </div>
          <p className="muted">{TYPES[p.type]} · {p.category}</p>

          <h4>Couleur : {c.name}</h4>
          <div className="swatches lg">
            {p.colors.map((x) => <button key={x.name} className={x.name === c.name ? 'sw on' : 'sw'} style={{ background: x.hex }} onClick={() => pick(x)} aria-label={x.name} />)}
          </div>

          <h4>Taille</h4>
          <div className="sizes">
            {p.sizes.map((s) => <button key={s} className={size === s ? 'on' : ''} onClick={() => { setSize(s); setErr(''); }}>{s}</button>)}
          </div>
          {err && <p className="err">{err}</p>}

          {isAdmin ? (
            <div className="admin-note">Vous êtes connecté en administrateur : le panier est réservé aux clients. <Link to="/admin">Modifier cet article dans l'administration</Link></div>
          ) : (
          <div className="buy">
            <div className="qty lg">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Diminuer">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(p.stock || 10, qty + 1))} aria-label="Augmenter">+</button>
            </div>
            <button className="btn full" onClick={add} disabled={p.stock <= 0}>{p.stock > 0 ? 'Ajouter au panier' : 'Rupture de stock'}</button>
            <button className={favs.includes(p.id) ? 'fav-lg on' : 'fav-lg'} onClick={() => toggleFav(p.id)} aria-label="Favori">♥</button>
          </div>
          )}
          {p.stock > 0 && p.stock <= 10 && <p className="low">Plus que {p.stock} en stock</p>}

          <details open><summary>Description</summary><p>{p.description}</p></details>
          <details><summary>Livraison et retours</summary><p>Livraison en 48 à 72 h, 7 DT ou offerte dès 200 DT. Retours gratuits sous 30 jours.</p></details>
        </div>
      </div>
      <CompleteLook product={p} />
      {similar.length > 0 && (
        <section className="block"><div className="block-h"><h2>Vous aimerez aussi</h2></div>
          <div className="grid">{similar.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>
      )}
    </div>
  );
}
