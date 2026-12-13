import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import { photo, asset } from '../components/ProductImage.jsx';

const HERO = '/img/femme/f39.jpg';
const PX = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`;
import ProductCard from '../components/ProductCard.jsx';

export default function Home() {
  const { products } = useShop();
  const news = products.filter((p) => p.isNew).slice(0, 8);
  const sales = products.filter((p) => p.oldPrice).slice(0, 8);
  return (
    <>
      <section className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(247,242,234,.92) 0%, rgba(247,242,234,.6) 45%, rgba(247,242,234,0) 75%), url(${asset(HERO)})` }}>
        <div className="wrap hero-in">
          <div className="hero-txt">
            <span className="kicker">Collection 2026-2027 · Quiet luxury</span>
            <h1>L'élégance, simplement</h1>
            <p>Cuir, laine, daim et or : des pièces intemporelles pour femme, homme et enfant, aux tons beige et chocolat, livrées partout en Tunisie en 48 à 72 h.</p>
            <div className="hero-cta">
              <Link className="btn" to="/femme">Découvrir la collection</Link>
              <Link className="btn outline" to="/femme?type=bag">Les sacs</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap cats">
        {[['/femme', 'Femme', '/img/femme/f51.jpg'], ['/homme', 'Homme', '/img/homme/h10.jpg'], ['/enfant', 'Enfant', '/img/enfant/e19.jpg']].map(([id, label, img]) => (
          <Link key={id} to={id} className="cat">
            <img src={asset(img)} alt={'Collection ' + label} loading="lazy" />
            <span>{label}</span>
          </Link>
        ))}
      </section>

      <section className="wrap shop-by">
        {[['coat', 'femme', 'Manteaux'], ['jacket', 'femme', 'Cuir'], ['blazer', 'femme', 'Tailleurs'], ['heels', 'femme', 'Escarpins'], ['sneakers', 'femme', 'Baskets'], ['bag', 'femme', 'Sacs'], ['jewelry', 'femme', 'Bijoux'], ['sweater', 'homme', 'Maille homme'], ['shoes', 'homme', 'Mocassins']].map(([t, c, l]) => (
          <Link key={t + c} to={`/${c}?type=${t}`} className="chip big">{l}</Link>
        ))}
      </section>

      <section className="wrap block">
        <div className="block-h"><h2>Nouveautés</h2><Link to="/nouveautes">Tout voir</Link></div>
        <div className="rail">{news.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="promo-band">
        <div className="wrap promo-in">
          <div><h2>Soldes jusqu'à −40 %</h2><p>Des prix barrés sur une sélection femme, homme et enfant.</p></div>
          <Link className="btn light" to="/soldes">Voir les soldes</Link>
        </div>
      </section>

      <section className="wrap block">
        <div className="block-h"><h2>Soldes</h2><Link to="/soldes">Tout voir</Link></div>
        <div className="grid">{sales.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="wrap perks">
        {[['Livraison rapide', 'En 48 à 72 h partout en Tunisie, offerte dès 200 DT.'], ['Retours gratuits', '30 jours pour changer d\'avis.'], ['Paiement à la livraison', 'Vous payez en espèces à réception du colis.']].map(([t, d]) => (
          <div key={t}><b>{t}</b><span>{d}</span></div>
        ))}
      </section>
    </>
  );
}
