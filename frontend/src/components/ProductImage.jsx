import { useEffect, useState } from 'react';
import ClothArt from './ClothArt.jsx';
import { useRecolored } from '../utils/recolor.js';

/** Images locales : chemin relatif dans la version en ligne (une seule page, pas de serveur). */
export const asset = (url) => (url && import.meta.env.VITE_TARGET === 'artifact' && url.startsWith('/img/') ? url.slice(1) : url);

/** Adresse d'image redimensionnée (Pexels ou Unsplash). */
export const sized = (url, w = 600) =>
  url.startsWith('data:') ? url : url.startsWith('/img/') ? asset(url) : url.includes('pexels.com') ? `${url}?auto=compress&cs=tinysrgb&w=${w}` : `${url}?auto=format&w=${w}&q=80`;

/** Adresse redimensionnée et recadrée (format portrait 2:3). */
export const photo = (url, w = 600, ratio = 1.5) =>
  url.startsWith('data:') ? url : url.startsWith('/img/') ? asset(url) : url.includes('pexels.com')
    ? `${url}?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${Math.round(w * ratio)}`
    : `${url}?auto=format&fit=crop&w=${w}&h=${Math.round(w * ratio)}&q=75`;

/**
 * Photo d'un article.
 * - src : photo précise à afficher (galerie) ; sinon la photo de la couleur ou la photo principale.
 * - Si l'article est « recolorable » et que la couleur choisie n'a pas sa propre photo,
 *   la photo produit est recolorée automatiquement dans la teinte choisie.
 * - worn : photo portée par une personne (jamais recolorée).
 */
export default function ProductImage({ product, color, src: forced, worn = false, width = 600, className = '', size, full = false }) {
  const [failed, setFailed] = useState(false);
  const c = color || product.colors?.[0];
  const base = forced || c?.image || product.image;
  const recolorable = !!product.recolor && !worn && !!c && !c.original && !c.image;
  // photo entière, jamais recadrée : l'article est toujours visible en entier
  const url = base && sized(base, width);
  const recolored = useRecolored(url, c?.hex, recolorable);
  useEffect(() => setFailed(false), [base]);

  if (!base || failed) return <ClothArt type={product.type} color={c?.hex || '#888888'} size={size} className={className} />;
  const waiting = recolorable && !recolored;
  return (
    <img className={'pimg ' + (full ? 'full ' : '') + (waiting ? 'waiting ' : '') + className}
      src={recolorable && recolored ? recolored : url} alt={product.name + (c ? ' — ' + c.name : '')} loading="lazy"
      width={size} style={size ? { width: size, height: size * 1.5 } : undefined} onError={() => setFailed(true)} />
  );
}
