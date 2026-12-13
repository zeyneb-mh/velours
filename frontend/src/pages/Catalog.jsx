import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams, useLocation } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { TYPES } from '../utils/format.js';

const TITLES = { femme: 'Femme', homme: 'Homme', enfant: 'Enfant', nouveautes: 'Nouveautés', soldes: 'Soldes' };

export default function Catalog() {
  const { products, loading } = useShop();
  const { category } = useParams();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const q = (params.get('q') || '').toLowerCase();
  const key = category || pathname.slice(1).split('/')[0];

  const [type, setTypeState] = useState(params.get('type') || '');
  useEffect(() => { setTypeState(params.get('type') || ''); }, [params, key]);
  const setType = (t) => setTypeState(t);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [max, setMax] = useState(500);
  const [sort, setSort] = useState('pertinence');
  const [showFilters, setShowFilters] = useState(false);

  const base = useMemo(() => products.filter((p) => {
    if (['femme', 'homme', 'enfant'].includes(key)) return p.category === key;
    if (key === 'nouveautes') return p.isNew;
    if (key === 'soldes') return !!p.oldPrice;
    if (key === 'recherche') return (p.name + ' ' + p.description + ' ' + p.category + ' ' + (TYPES[p.type] || '')).toLowerCase().includes(q);
    return true;
  }), [products, key, q]);

  const types = [...new Set(base.map((p) => p.type))];
  const sizes = [...new Set(base.flatMap((p) => p.sizes))];
  const colors = [...new Map(base.flatMap((p) => p.colors).map((c) => [c.name, c])).values()];

  let list = base.filter((p) => (!type || p.type === type) && (!size || p.sizes.includes(size)) && (!color || p.colors.some((c) => c.name === color)) && p.price <= max);
  if (sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
  if (sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
  if (sort === 'promo') list = [...list].sort((a, b) => (b.oldPrice ? 1 - b.price / b.oldPrice : 0) - (a.oldPrice ? 1 - a.price / a.oldPrice : 0));

  const reset = () => { setType(''); setSize(''); setColor(''); setMax(500); };
  const title = key === 'recherche' ? `Résultats pour « ${params.get('q') || ''} »` : TITLES[key] || 'Boutique';

  return (
    <div className="wrap catalog">
      <div className="cat-h">
        <h1>{title}</h1>
        <span className="muted">{list.length} article{list.length > 1 ? 's' : ''}</span>
      </div>
      <div className="toolbar">
        <button className="btn outline" onClick={() => setShowFilters(!showFilters)}>Filtres{(type || size || color || max < 500) ? ' •' : ''}</button>
        <div className="chips">
          <button className={!type ? 'chip on' : 'chip'} onClick={() => setType('')}>Tout</button>
          {types.map((t) => <button key={t} className={type === t ? 'chip on' : 'chip'} onClick={() => setType(t)}>{TYPES[t] || t}</button>)}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Trier">
          <option value="pertinence">Pertinence</option><option value="asc">Prix croissant</option>
          <option value="desc">Prix décroissant</option><option value="promo">Meilleures remises</option>
        </select>
      </div>
      {showFilters && (
        <div className="filters">
          <div><h4>Taille</h4><div className="chips">{sizes.map((s) => <button key={s} className={size === s ? 'chip on' : 'chip'} onClick={() => setSize(size === s ? '' : s)}>{s}</button>)}</div></div>
          <div><h4>Couleur</h4><div className="chips">{colors.map((c) => <button key={c.name} className={color === c.name ? 'chip on' : 'chip'} onClick={() => setColor(color === c.name ? '' : c.name)}><i className="dot" style={{ background: c.hex }} />{c.name}</button>)}</div></div>
          <div><h4>Prix maximum : {max} DT</h4><input type="range" min="20" max="500" step="10" value={max} onChange={(e) => setMax(+e.target.value)} aria-label="Prix maximum" /></div>
          <button className="link" onClick={reset}>Effacer les filtres</button>
        </div>
      )}
      {loading ? <div className="grid">{Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton" />)}</div>
        : list.length ? <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        : (base.length === 0 && ['homme', 'enfant'].includes(key)) ? <div className="empty soon"><h2>Collection {key} bientôt disponible</h2><p>Notre sélection {key} 2026-2027 arrive très prochainement.</p><a className="btn" href="/femme">Découvrir la collection femme</a></div>
        : <div className="empty"><p>Aucun article ne correspond à ces critères.</p><button className="btn" onClick={reset}>Effacer les filtres</button></div>}
    </div>
  );
}
