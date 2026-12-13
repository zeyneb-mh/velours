import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Favorites() {
  const { products, favs } = useShop();
  const list = products.filter((p) => favs.includes(p.id));
  return (
    <div className="wrap catalog">
      <div className="cat-h"><h1>Mes favoris</h1><span className="muted">{list.length} article(s)</span></div>
      {list.length ? <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        : <div className="empty"><p>Touchez le cœur d'un article pour le retrouver ici.</p><Link className="btn" to="/nouveautes">Découvrir les nouveautés</Link></div>}
    </div>
  );
}
