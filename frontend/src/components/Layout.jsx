import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../auth';
import { Icon } from './ui';

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-logo"><Icon name="flame" /></span>FireDispatch
          </Link>

          <nav className="nav">
            <NavLink to="/" end><Icon name="home" />Части</NavLink>
            <NavLink to="/calls"><Icon name={user ? 'phone' : 'lock'} />Вызовы</NavLink>
            <NavLink to="/profile"><Icon name={user ? 'user' : 'lock'} />Профиль</NavLink>
            {user?.role === 'ADMIN' && <NavLink to="/admin"><Icon name="shield" />Управление</NavLink>}
          </nav>

          <div className="topbar-right">
            {user ? (
              <>
                <Link to="/profile" className="me">
                  <span className="avatar">{user.username[0].toUpperCase()}</span>
                  <span className="me-text"><b>{user.username}</b><small>{user.role}</small></span>
                </Link>
                <button className="icon-btn" title="Выйти" onClick={logout}><Icon name="logout" /></button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">Войти</Link>
                <Link to="/signup" className="btn btn-primary">Регистрация</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container"><Outlet /></main>
    </>
  );
}
