export const money = (n) =>
  Number(n || 0).toLocaleString('fr-TN', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' DT';

export const CATEGORIES = [
  { id: 'femme', label: 'Femme' },
  { id: 'homme', label: 'Homme' },
  { id: 'enfant', label: 'Enfant' },
];

export const TYPES = {
  tshirt: 'T-shirts et tops', shirt: 'Chemises', hoodie: 'Sweats', sweater: 'Pulls', jeans: 'Pantalons',
  shorts: 'Shorts', dress: 'Robes', skirt: 'Jupes', blazer: 'Tailleurs et ensembles', set: 'Ensembles', jacket: 'Vestes et blousons', coat: 'Manteaux',
  sneakers: 'Baskets', heels: 'Escarpins et ballerines', shoes: 'Mocassins', boots: 'Bottes et mules', bag: 'Sacs', jewelry: 'Bijoux et montres', cap: 'Accessoires',
};

/** Mélange une couleur avec du blanc (amount entre 0 et 1) pour les fonds d'images. */
export function tint(hex, amount = 0.82) {
  const n = parseInt(hex.slice(1), 16);
  const lum = (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
  if (lum > 0.82) return '#e4e4e0'; // vêtement clair : fond gris pour qu'il reste visible
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (255 - c) * amount));
  return '#' + ch.map((c) => c.toString(16).padStart(2, '0')).join('');
}
