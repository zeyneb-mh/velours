import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/index.js';
import { money } from '../utils/format.js';

const CITIES = ['Tunis', 'Ariana', 'Ben Arous', 'La Manouba', 'Nabeul', 'Bizerte', 'Sousse', 'Monastir', 'Mahdia', 'Sfax', 'Kairouan', 'Gabès', 'Médenine', 'Gafsa', 'Autre'];

export default function Checkout() {
  const { items, totals, promo, setPromo, clearCart } = useShop();
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', address: user?.address || '', city: user?.city || 'Tunis' });
  const [code, setCode] = useState(promo?.code || '');
  const [promoMsg, setPromoMsg] = useState(null);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [fail, setFail] = useState('');
  const nav = useNavigate();

  if (!items.length) return <div className="wrap page-pad empty"><h1>Votre panier est vide</h1><Link className="btn" to="/">Continuer mes achats</Link></div>;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const applyCode = async () => {
    const r = await api.checkPromo(code, totals.subtotal);
    setPromoMsg(r);
    setPromo(r.ok ? r.promo : null);
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 3) e.name = 'Indiquez votre nom complet.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Adresse e-mail invalide.';
    if (!/^[2-9]\d{7}$/.test(form.phone.replace(/\s/g, ''))) e.phone = 'Numéro tunisien à 8 chiffres.';
    if (form.address.trim().length < 6) e.address = 'Adresse trop courte.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSending(true); setFail('');
    try {
      const order = await api.createOrder({
        customer: { ...form, phone: form.phone.replace(/\s/g, '') },
        items: items.map(({ productId, name, type, image, color, size, qty, price }) => ({ productId, name, type, image, color, size, qty, price })),
        promoCode: promo?.code || null,
        payment: 'livraison',
      });
      clearCart();
      nav('/confirmation', { state: { order } });
    } catch (err) {
      setFail(err.message || 'La commande n\'a pas pu être envoyée.');
    } finally { setSending(false); }
  };

  const Field = ({ k, label, type = 'text', ...rest }) => (
    <label className="field"><span>{label}</span>
      <input type={type} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} {...rest} />
      {errors[k] && <em>{errors[k]}</em>}
    </label>
  );

  return (
    <div className="wrap page-pad">
      <h1>Finaliser la commande</h1>
      <div className="checkout">
        <form onSubmit={submit} className="co-form" noValidate>
          {!user && <p className="hint">Vous avez un compte ? <Link to="/connexion" state={{ from: '/commande' }}>Connectez-vous</Link> pour retrouver vos commandes.</p>}
          <h3>Livraison</h3>
          {Field({ k: 'name', label: 'Nom et prénom', autoComplete: 'name' })}
          <div className="two">
            {Field({ k: 'email', label: 'E-mail', type: 'email', autoComplete: 'email' })}
            {Field({ k: 'phone', label: 'Téléphone', type: 'tel', autoComplete: 'tel', placeholder: '20 123 456' })}
          </div>
          {Field({ k: 'address', label: 'Adresse', autoComplete: 'street-address' })}
          <label className="field"><span>Gouvernorat</span>
            <select value={form.city} onChange={set('city')}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <h3>Paiement</h3>
          <div className="pay on"><b>Paiement à la livraison</b><span>Vous réglez en espèces à la réception du colis.</span></div>
          {fail && <p className="err">{fail}</p>}
          <button className="btn full" disabled={sending}>{sending ? 'Envoi…' : `Confirmer la commande · ${money(totals.total)}`}</button>
        </form>

        <aside className="summary">
          <h3>Récapitulatif</h3>
          {items.map((it) => (
            <div className="line sm" key={it.productId + it.color.name + it.size}>
              <ProductImage product={it} color={it.color} width={120} size={56} />
              <div className="line-info"><b>{it.name}</b><span>{it.color.name} · {it.size} · ×{it.qty}</span></div>
              <span className="money">{money(it.price * it.qty)}</span>
            </div>
          ))}
          <div className="promo">
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Code promo" aria-label="Code promo" />
            <button type="button" className="btn outline" onClick={applyCode}>Appliquer</button>
          </div>
          {promoMsg && <p className={promoMsg.ok ? 'ok' : 'err'}>{promoMsg.message}</p>}
          {promo && !totals.promoValid && <p className="err">Le code {promo.code} ne s'applique plus à ce montant.</p>}
          <div className="row"><span>Sous-total</span><span className="money">{money(totals.subtotal)}</span></div>
          {totals.discount > 0 && <div className="row red"><span>Remise ({promo.code})</span><span className="money">−{money(totals.discount)}</span></div>}
          <div className="row"><span>Livraison</span><span className="money">{totals.shipping ? money(totals.shipping) : 'Offerte'}</span></div>
          <div className="row total"><span>Total</span><span className="money">{money(totals.total)}</span></div>
        </aside>
      </div>
    </div>
  );
}
