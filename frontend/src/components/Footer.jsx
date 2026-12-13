import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap ftr-grid">
        <div>
          <div className="logo light">VELOURS</div>
          <p>Maison de prêt-à-porter aux lignes intemporelles : laine, cuir, daim et maille, dans des tons beige et chocolat. Pour femme, homme et enfant, livré partout en Tunisie.</p>
        </div>
        <div><h4>Boutique</h4><Link to="/femme">Femme</Link><Link to="/homme">Homme</Link><Link to="/enfant">Enfant</Link><Link to="/soldes">Soldes</Link></div>
        <div><h4>Aide</h4><span>Livraison 48 à 72 h</span><span>Retours gratuits 30 jours</span><span>Paiement à la livraison</span></div>
        <div><h4>Mon compte</h4><Link to="/connexion">Connexion</Link><Link to="/inscription">Créer un compte</Link><Link to="/compte">Mes commandes</Link><Link to="/admin">Administration</Link></div>
      </div>
      <div className="wrap ftr-bottom">© 2026 VELOURS · Tunis · Boutique de démonstration</div>
    </footer>
  );
}
