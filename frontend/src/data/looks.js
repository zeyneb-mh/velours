// Looks complets (outfits) : une photo d'ambiance + les articles qui composent la tenue.
// Sur la page d'un article, tous les looks qui le contiennent sont proposés (« Complète le look »).
const himg = (n) => `/img/homme/h${String(n).padStart(2, '0')}.jpg`;
const eimg = (n) => `/img/enfant/e${String(n).padStart(2, '0')}.jpg`;
const img = (n) => `/img/femme/f${String(n).padStart(2, '0')}.jpg`;

export const LOOKS = [
  { id: 'fourrure', name: 'Fourrure', image: img(72), items: ['f-veste-fourrure', 'f-chapka', 'f-bottes-hautes', 'f-sac-seau'] },
  { id: 'maille-chocolat', name: 'Maille chocolat', image: img(71), items: ['f-ensemble-maille', 'f-baskets-retro', 'f-echarpe-franges', 'f-cabas-daim'] },
  { id: 'camionneur', name: 'Col camionneur', image: img(62), items: ['f-pull-camionneur', 'f-sac-baguette', 'f-sabots', 'f-cache-oreilles'] },
  { id: 'echarpe', name: 'Écharpe douce', image: img(76), items: ['f-echarpe-franges', 'f-pull-creme', 'f-ballerines-resille', 'f-montre-cuir'] },
  { id: 'raye', name: 'Rayures', image: img(75), items: ['f-pull-raye', 'f-ballerines-resille', 'f-sac-crochet', 'f-pinces'] },
  { id: 'quiet-luxury', name: 'Quiet luxury', image: img(1), items: ['f-blouson-ceinture', 'f-cabas-daim', 'f-baskets-retro', 'f-lunettes'] },
  { id: 'aviateur', name: 'Aviateur', image: img(36), items: ['f-veste-aviateur', 'f-bottes-hautes', 'f-sac-seau', 'f-lunettes'] },
  { id: 'bordeaux', name: 'Bordeaux', image: img(37), items: ['f-blouson-oversize', 'f-sac-demi-lune', 'f-escarpins-slingback', 'f-boucles'] },
  { id: 'tailleur', name: 'Tailleur neutre', image: img(46), items: ['f-gilet-tailleur', 'f-baskets-retro', 'f-cabas-daim', 'f-montre-serpent', 'f-lunettes'] },
  { id: 'noir-chic', name: 'Noir chic', image: img(41), items: ['f-ensemble-gilet', 'f-minaudiere', 'f-escarpins-slingback', 'f-bracelets'] },
  { id: 'caban', name: 'Caban rouge', image: img(4), items: ['f-caban', 'f-ceinture', 'f-bottes-hautes', 'f-sac-seau'] },
  { id: 'manteau', name: 'Manteau écru', image: img(54), items: ['f-manteau-long', 'f-pull-creme', 'f-baskets-retro', 'f-cabas-monogramme'] },
  { id: 'cosy', name: 'Cosy', image: img(11), items: ['f-pull-creme', 'f-mules-fourrees', 'f-sac-baguette', 'f-pinces'] },
  { id: 'veste-laine', name: 'Veste en laine', image: img(2), items: ['f-veste-laine', 'f-ballerines', 'f-sac-crochet', 'f-lunettes'] },
  { id: 'bijoux', name: 'Bijoux dorés', image: img(23), items: ['f-coffret-montre', 'f-bagues', 'f-boucles', 'f-bracelets', 'f-montre-cuir'] },
  { id: 'ete', name: 'Été', image: img(29), items: ['f-sac-raphia', 'f-escarpins-slingback', 'f-lunettes', 'f-boucles'] },
  // Homme
  { id: 'h-old-money', name: 'Old money', image: himg(10), items: ['h-chemise', 'h-pantalon-pinces', 'h-mocassins'] },
  { id: 'h-riviera', name: 'Riviera', image: himg(11), items: ['h-chemise', 'h-pantalon-pinces', 'h-mocassins', 'h-bomber'] },
  { id: 'h-polo', name: 'Polo et pinces', image: himg(12), items: ['h-polo-maille', 'h-pantalon-pinces', 'h-baskets-cuir'] },
  { id: 'h-maille-camel', name: 'Maille camel', image: himg(16), items: ['h-pull-zip', 'h-pantalon-pinces', 'h-baskets-cuir', 'h-chemise'] },
  { id: 'h-bordeaux', name: 'Bordeaux', image: himg(17), items: ['h-pull-zip', 'h-chemise', 'h-baskets-daim'] },
  { id: 'h-gentleman', name: 'Gentleman', image: himg(8), items: ['h-pull-cotele', 'h-chemise', 'h-pantalon-pinces', 'h-mocassins'] },
  { id: 'h-week-end', name: 'Week-end', image: himg(3), items: ['h-bomber', 'h-sweat-zip', 'h-baskets-daim'] },
  { id: 'h-daim', name: 'Daim chocolat', image: himg(7), items: ['h-blouson-daim', 'h-polo-raye', 'h-pantalon-pinces', 'h-mocassins'] },
  { id: 'h-marine', name: 'Marine et noir', image: himg(28), items: ['h-pull-zip', 'h-pantalon-pinces', 'h-baskets-cuir'] },
  { id: 'h-lin', name: 'Lin chocolat', image: himg(34), items: ['h-chemise-lin', 'h-pantalon-plisse', 'h-mocassins'] },
  { id: 'h-olive', name: 'Olive et beige', image: himg(42), items: ['h-polo-maille', 'h-pantalon-plisse', 'h-mocassins'] },
  { id: 'h-ete', name: 'Été en lin', image: himg(35), items: ['h-chemise-lin', 'h-pantalon-pinces', 'h-baskets-toile'] },
  { id: 'h-casual', name: 'Casual', image: himg(40), items: ['h-jean-droit', 'h-chemise-lin', 'h-baskets-cuir'] },
  // Enfant
  { id: 'e-hiver', name: 'Petit hiver', image: eimg(2), items: ['e-blouson-peau', 'e-pull-gaufre', 'e-bonnet', 'e-bottines'] },
  { id: 'e-fourrure', name: 'Tout doux', image: eimg(21), items: ['e-manteau-fourrure', 'e-robe-velours', 'e-bottines'] },
  { id: 'e-velours', name: 'Velours', image: eimg(19), items: ['e-ensemble-velours', 'e-manteau-fourrure', 'e-sabots'] },
  { id: 'e-sport', name: 'Décontracté', image: eimg(1), items: ['e-ensemble-sweat', 'e-baskets', 'e-bonnet'] },
  { id: 'e-college', name: 'Collège', image: eimg(39), items: ['e-pull-sans-manches', 'e-mocassins', 'e-jean-large'] },
  { id: 'e-sherpa', name: 'Sherpa', image: eimg(26), items: ['e-manteau-sherpa', 'e-robe-velours', 'e-ballerines-perles'] },
  { id: 'e-street', name: 'Street', image: eimg(35), items: ['e-blouson-jean', 'e-sweat-brode', 'e-baskets-scratch'] },
  { id: 'e-foret', name: 'Forêt', image: eimg(36), items: ['e-ensemble-zip', 'e-mocassins', 'e-bonnet'] },
];
