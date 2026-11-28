import { createContext, useContext, useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router';
import { api, getToken, setToken } from './api';
import { Loader } from './components/ui';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api('/users/me').then(setUser).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const signIn = async (token) => {
    setToken(token);
    setUser(await api('/users/me'));
  };

  const logout = () => {
    setToken(null);
    window.location.assign('/');
  };

  return <AuthContext.Provider value={{ user, loading, signIn, logout }}>{children}</AuthContext.Provider>;
}

export function RequireAuth({ role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) {
    return (
      <div className="no-access">
        <h1>Нет доступа</h1>
        <p className="muted">Этот раздел доступен только роли {role}. Ваша роль: {user.role}.</p>
        <Link to="/" className="btn btn-ghost">На главную</Link>
      </div>
    );
  }
  return <Outlet />;
}
