import { BrowserRouter, MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ShopProvider, useShop } from './context/ShopContext.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Home from './pages/Home.jsx';
import Catalog from './pages/Catalog.jsx';
import Product from './pages/Product.jsx';
import Checkout from './pages/Checkout.jsx';
import Confirmation from './pages/Confirmation.jsx';
import Favorites from './pages/Favorites.jsx';
import Admin from './pages/Admin.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Account from './pages/Account.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

// Dans la page Claude, l'adresse ne peut pas changer : on utilise un routeur en mémoire.
const Router = import.meta.env.VITE_TARGET === 'artifact' ? MemoryRouter : BrowserRouter;

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Toast() {
  const { toast } = useShop();
  return <div className={toast ? 'toast on' : 'toast'} role="status">{toast}</div>;
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
      <ShopProvider>
        <ScrollTop />
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/:category" element={<Catalog />} />
            <Route path="/recherche" element={<Catalog />} />
            <Route path="/produit/:id" element={<Product />} />
            <Route path="/favoris" element={<Favorites />} />
            <Route path="/commande" element={<Checkout />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/connexion" element={<AuthPage mode="login" />} />
            <Route path="/inscription" element={<AuthPage mode="register" />} />
            <Route path="/compte" element={<Account />} />
          </Routes>
        </main>
        <Footer />
        <CartDrawer />
        <Toast />
      </ShopProvider>
      </AuthProvider>
    </Router>
  );
}
