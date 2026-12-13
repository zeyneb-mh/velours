import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/index.js';

const Auth = createContext(null);
export const useAuth = () => useContext(Auth);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => { api.me().then((u) => { setUser(u); setReady(true); }); }, []);

  const value = {
    user, ready, isAdmin: user?.role === 'admin',
    async login(email, password) { const u = await api.login(email, password); setUser(u); return u; },
    async register(name, email, password) { const u = await api.register(name, email, password); setUser(u); return u; },
    async update(data) { const u = await api.updateMe(data); setUser({ ...user, ...u }); },
    logout() { api.logout(); setUser(null); },
  };
  return <Auth.Provider value={value}>{children}</Auth.Provider>;
}
