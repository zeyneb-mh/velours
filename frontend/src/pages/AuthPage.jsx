import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { photo, asset } from '../components/ProductImage.jsx';

const BG = '/img/femme/f54.jpg';

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { user, login, register } = useAuth();
  const nav = useNavigate();
  const from = useLocation().state?.from;
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  if (user) return <Navigate to={from || (user.role === 'admin' ? '/admin' : '/compte')} replace />;

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!isLogin) {
      if (f.name.trim().length < 2) return setErr('Indiquez votre nom.');
      if (f.password.length < 6) return setErr('Le mot de passe doit contenir au moins 6 caractères.');
      if (f.password !== f.confirm) return setErr('Les deux mots de passe ne correspondent pas.');
    }
    setBusy(true);
    try {
      const u = isLogin ? await login(f.email, f.password) : await register(f.name, f.email, f.password);
      nav(from || (u.role === 'admin' ? '/admin' : '/compte'), { replace: true });
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <div className="auth-art" style={{ backgroundImage: `url(${asset(BG)})` }}>
        <div><b>VELOURS</b><span>{isLogin ? 'Bon retour parmi nous.' : 'Créez votre compte et suivez vos commandes.'}</span></div>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <div className="auth-tabs">
          <Link to="/connexion" state={{ from }} className={isLogin ? 'on' : ''}>Connexion</Link>
          <Link to="/inscription" state={{ from }} className={!isLogin ? 'on' : ''}>Créer un compte</Link>
        </div>
        <h1>{isLogin ? 'Se connecter' : 'Créer un compte'}</h1>
        {!isLogin && <label className="field"><span>Nom et prénom</span><input value={f.name} onChange={set('name')} autoComplete="name" required /></label>}
        <label className="field"><span>E-mail</span><input type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></label>
        <label className="field"><span>Mot de passe</span>
          <div className="pw"><input type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} autoComplete={isLogin ? 'current-password' : 'new-password'} required />
            <button type="button" className="link" onClick={() => setShow(!show)}>{show ? 'Masquer' : 'Afficher'}</button></div>
        </label>
        {!isLogin && <label className="field"><span>Confirmer le mot de passe</span><input type={show ? 'text' : 'password'} value={f.confirm} onChange={set('confirm')} autoComplete="new-password" required /></label>}
        {err && <p className="err">{err}</p>}
        <button className="btn full" disabled={busy}>{busy ? 'Patientez…' : isLogin ? 'Se connecter' : 'Créer mon compte'}</button>
        <p className="muted small">{isLogin ? 'Pas encore de compte ? ' : 'Déjà inscrit ? '}<Link to={isLogin ? '/inscription' : '/connexion'} state={{ from }}>{isLogin ? 'Inscrivez-vous' : 'Connectez-vous'}</Link></p>
      </form>
    </div>
  );
}
