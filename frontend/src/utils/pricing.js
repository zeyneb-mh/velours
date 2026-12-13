// Règles de calcul partagées : ce fichier est identique côté front (src/utils/pricing.js)
export const SHIPPING_FEE = 7;
export const FREE_SHIPPING_FROM = 200;

const round = (n) => Math.round(n * 1000) / 1000; // le dinar a 3 décimales (millimes)

/** Vérifie un code promo pour un sous-total donné. Renvoie { ok, message }. */
export function checkPromo(promo, subtotal) {
  if (!promo || !promo.active) return { ok: false, message: 'Code promo invalide.' };
  if (subtotal < (promo.minTotal || 0))
    return { ok: false, message: `Ce code est valable dès ${promo.minTotal} DT d'achat.` };
  return { ok: true, message: promo.label || 'Code appliqué.' };
}

/** Calcule sous-total, remise, livraison et total d'un panier. */
export function computeTotals(items, promo) {
  const subtotal = round(items.reduce((s, i) => s + i.price * i.qty, 0));
  const valid = promo && checkPromo(promo, subtotal).ok;
  let discount = 0;
  if (valid && promo.type === 'percent') discount = round((subtotal * promo.value) / 100);
  if (valid && promo.type === 'fixed') discount = Math.min(promo.value, subtotal);
  let shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  if (valid && promo.type === 'shipping') shipping = 0;
  const total = round(subtotal - discount + shipping);
  return { subtotal, discount, shipping, total, promoValid: !!valid };
}
