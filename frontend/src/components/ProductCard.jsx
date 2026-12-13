import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { money } from '../utils/format.js';

export default function ProductCard({ p }) {
  const { favs, toggleFav, isAdmin } = useShop();
  const [color, setColor] = useState(p.colors[0]);
  const [hover, setHover] = useState(false);
  const second = p.recolor ? null : color.images?.[0];
  const wornShot = p.worn?.[0];
  const fav = favs.includes(p.id);
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return (
    <article className="card">
      <Link to={'/produit/' + p.id} className="card-img" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        {hover && wornShot ? <ProductImage product={p} color={color} src={wornShot} worn width={500} />
          : <ProductImage product={p} color={hover && second ? { ...color, image: second } : color} width={500} />}
        {second && <span className="more-shots">{1 + color.images.length} photos</span>}
        <div className="tags">
          {p.isNew && <span className="tag">Nouveau</span>}
          {off > 0 && <span className="tag red">−{off} %</span>}
        </div>
      </Link>
      {!isAdmin && <button className={fav ? 'fav on' : 'fav'} onClick={() => toggleFav(p.id)} aria-label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}>♥</button>}
      <div className="card-body">
        <Link to={'/produit/' + p.id} className="card-name">{p.name}</Link>
        <div className="prices">
          <span className={off ? 'price red' : 'price'}>{money(p.price)}</span>
          {off > 0 && <s>{money(p.oldPrice)}</s>}
        </div>
        <div className="swatches">
          {p.colors.map((c) => (
            <button key={c.name} className={c.name === color.name ? 'sw on' : 'sw'} style={{ background: c.hex }}
              onClick={() => setColor(c)} aria-label={c.name} title={c.name} />
          ))}
        </div>
      </div>
    </article>
  );
}
