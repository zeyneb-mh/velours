import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { TYPES } from '../utils/format.js';
import { photo } from './ProductImage.jsx';

const Icon = ({ d }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const ICONS = {
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z',
  bag: 'M6 7h12l1 14H5L6 7zM9 7a3 3 0 0 1 6 0',
  user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  menu: 'M3 6h18M3 12h18M3 18h18',
};

// Familles de produits affichées dans le menu déroulant
const GROUPS = [
  ['Vêtements', ['tshirt', 'shirt', 'sweater', 'hoodie', 'dress', 'skirt', 'jeans', 'shorts', 'set']],
  ['Vestes et manteaux', ['blazer', 'jacket', 'coat']],
  ['Chaussures', ['sneakers', 'shoes', 'heels', 'boots']],
  ['Sacs et bijoux', ['bag', 'jewelry', 'cap']],
];
const MENU = [['femme', 'Femme'], ['homme', 'Homme'], ['enfant', 'Enfant']];

export default function Header() {
  const { count, favs, setCartOpen, products, isAdmin } = useShop();
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const nav = useNavigate();
  const close = () => { setOpen(false); setMega(null); };

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    nav('/recherche?q=' + encodeURIComponent(q.trim()));
    setSearchOpen(false); close();
  };

  const typesOf = (cat) => new Set(products.filter((p) => p.category === cat).map((p) => p.type));
  const cover = (cat) => products.find((p) => p.category === cat && p.image);

  return (
    <header className="hdr" onMouseLeave={() => setMega(null)}>
      <div className="topbar">Livraison offerte dès 200 DT · Retours gratuits sous 30 jours · Paiement à la livraison</div>
      <div className="hdr-in wrap">
        <button className="icon-btn burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}><Icon d={ICONS.menu} /></button>
        <Link to="/" className="logo" onClick={close}>VELOURS</Link>
        <nav className={open ? 'mainnav on' : 'mainnav'}>
          {MENU.map(([id, label]) => (
            <div key={id} className="navitem" onMouseEnter={() => setMega(id)}>
              <NavLink to={'/' + id} onClick={close}>{label}</NavLink>
              <div className="subnav">
                {[...typesOf(id)].map((t) => <Link key={t} to={`/${id}?type=${t}`} onClick={close}>{TYPES[t]}</Link>)}
              </div>
            </div>
          ))}
          <NavLink to="/nouveautes" onClick={close} onMouseEnter={() => setMega(null)}>Nouveautés</NavLink>
          <NavLink to="/soldes" onClick={close} className="sale" onMouseEnter={() => setMega(null)}>Soldes</NavLink>
        </nav>
        <div className="hdr-actions">
          <form className={searchOpen ? 'search on' : 'search'} onSubmit={submit} role="search">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher" aria-label="Rechercher un article" />
          </form>
          <button className="icon-btn" onClick={() => setSearchOpen(!searchOpen)} aria-label="Recherche"><Icon d={ICONS.search} /></button>
          <Link className="icon-btn" to={user ? '/compte' : '/connexion'} aria-label={user ? 'Mon compte' : 'Se connecter'} title={user ? user.name : 'Se connecter'}>
            <Icon d={ICONS.user} />{user && <span className="dot-on" />}
          </Link>
          {isAdmin ? (
            <Link className="btn sm admin-link" to="/admin">Administration</Link>
          ) : (<>
            <Link className="icon-btn hide-sm" to="/favoris" aria-label="Favoris"><Icon d={ICONS.heart} />{favs.length > 0 && <span className="badge">{favs.length}</span>}</Link>
            <button className="icon-btn" onClick={() => setCartOpen(true)} aria-label="Panier"><Icon d={ICONS.bag} />{count > 0 && <span className="badge">{count}</span>}</button>
          </>)}
        </div>
      </div>
      {mega && (
        <div className="mega">
          <div className="wrap mega-in">
            {GROUPS.map(([g, types]) => {
              const avail = types.filter((t) => typesOf(mega).has(t));
              if (!avail.length) return null;
              return (
                <div key={g}><h4>{g}</h4>
                  {avail.map((t) => <Link key={t} to={`/${mega}?type=${t}`} onClick={close}>{TYPES[t]}</Link>)}
                </div>
              );
            })}
            <div><h4>Sélection</h4>
              <Link to={`/${mega}`} onClick={close}>Tout voir</Link>
              <Link to="/nouveautes" onClick={close}>Nouveautés</Link>
              <Link to="/soldes" onClick={close} className="red">Soldes</Link>
            </div>
            {cover(mega) && (
              <Link to={'/' + mega} className="mega-pic" onClick={close}>
                <img src={photo(cover(mega).image, 400)} alt="" />
                <span>Collection {MENU.find((m) => m[0] === mega)[1]}</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
