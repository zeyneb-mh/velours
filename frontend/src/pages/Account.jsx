import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/index.js';
import { money } from '../utils/format.js';

const CITIES = ['Tunis', 'Ariana', 'Ben Arous', 'La Manouba', 'Nabeul', 'Bizerte', 'Sousse', 'Monastir', 'Mahdia', 'Sfax', 'Kairouan', 'Gabès', 'Médenine', 'Gafsa', 'Autre'];

export default function Account() {
  const { user, ready, update, logout, isAdmin } = useAuth();
  const [orders, setOrders] = useState(null);
  const [f, setF] = useState(null);
  const [msg, setMsg] = useState('');
  const nav = useNavigate();

  useEffect(() => { if (user) { setF({ name: user.name || '', phone: user.phone || '', address: user.address || '', city: user.city || 'Tunis' }); api.myOrders().then(setOrders).catch(() => setOrders([])); } }, [user]);

  if (!ready) return <div className="wrap page-pad">Chargement…</div>;
  if (!user) return <Navigate to="/connexion" state={{ from: '/compte' }} replace />;

  const save = async (e) => { e.preventDefault(); await update(f); setMsg('Profil enregistré.'); };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="wrap page-pad">
      <div className="cat-h"><h1>Bonjour {user.name.split(' ')[0]}</h1><button className="link" onClick={() => { logout(); nav('/'); }}>Se déconnecter</button></div>
      {isAdmin && <p><Link className="btn" to="/admin">Ouvrir l'administration</Link></p>}
      {!isAdmin && orders && orders.length === 0 && (
        <div className="welcome">Bienvenue chez VELOURS ! Votre code de bienvenue : <b>BIENVENUE10</b> (−10 % sur votre première commande).</div>
      )}
      <div className="account">
        <section>
          <h3>Mes commandes</h3>
          {orders === null ? <p className="muted">Chargement…</p> : orders.length === 0 ? <p className="muted">Aucune commande pour le moment. <Link to="/nouveautes">Découvrir les nouveautés</Link></p> :
            orders.map((o) => (
              <div className="order" key={o.number}>
                <div className="row"><b>{o.number}</b><span className={'status s-' + o.status}>{o.status}</span></div>
                <span className="muted small">{new Date(o.createdAt).toLocaleDateString('fr-TN')} · {o.items.reduce((s, i) => s + i.qty, 0)} article(s)</span>
                <div className="row"><span>{o.items.map((i) => i.name).join(', ')}</span><b className="money">{money(o.total)}</b></div>
              </div>
            ))}
        </section>
        {f && (
          <form onSubmit={save}>
            <h3>Mes informations</h3>
            <label className="field"><span>Nom</span><input value={f.name} onChange={set('name')} /></label>
            <label className="field"><span>E-mail</span><input value={user.email} disabled /></label>
            <label className="field"><span>Téléphone</span><input value={f.phone} onChange={set('phone')} /></label>
            <label className="field"><span>Adresse</span><input value={f.address} onChange={set('address')} /></label>
            <label className="field"><span>Gouvernorat</span><select value={f.city} onChange={set('city')}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
            {msg && <p className="ok">{msg}</p>}
            <button className="btn">Enregistrer</button>
          </form>
        )}
      </div>
    </div>
  );
}
