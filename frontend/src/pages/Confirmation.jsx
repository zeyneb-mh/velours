import { Link, useLocation } from 'react-router-dom';
import { money } from '../utils/format.js';

export default function Confirmation() {
  const order = useLocation().state?.order;
  if (!order) return <div className="wrap page-pad empty"><h1>Aucune commande en cours</h1><Link className="btn" to="/">Retour à la boutique</Link></div>;
  return (
    <div className="wrap page-pad confirm">
      <div className="check">✓</div>
      <h1>Merci {order.customer.name.split(' ')[0]} !</h1>
      <p>Votre commande <b>{order.number}</b> est enregistrée. Vous serez contacté au {order.customer.phone} avant la livraison.</p>
      {order.local && <p className="muted small">Mode démonstration : cette commande est gardée dans votre navigateur, pas dans la base de données.</p>}
      <div className="receipt">
        {order.items.map((i, k) => <div className="row" key={k}><span>{i.name} · {i.size} ×{i.qty}</span><span className="money">{money(i.price * i.qty)}</span></div>)}
        <div className="row"><span>Sous-total</span><span className="money">{money(order.subtotal)}</span></div>
        {order.discount > 0 && <div className="row red"><span>Remise {order.promoCode}</span><span className="money">−{money(order.discount)}</span></div>}
        <div className="row"><span>Livraison</span><span className="money">{order.shipping ? money(order.shipping) : 'Offerte'}</span></div>
        <div className="row total"><span>Total à payer à la livraison</span><span className="money">{money(order.total)}</span></div>
      </div>
      <Link className="btn" to="/">Continuer mes achats</Link>
    </div>
  );
}
