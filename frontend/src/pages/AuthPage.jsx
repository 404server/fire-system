import { useState } from 'react';
import { Link, Navigate, NavLink, useLocation } from 'react-router';
import { api, useAction } from '../api';
import { useAuth } from '../auth';
import { Feedback, Icon } from '../components/ui';

const DEMO = [['admin', 'ADMIN'], ['dispatcher', 'DISPATCHER']];

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { user, signIn } = useAuth();
  const location = useLocation();
  const from = location.state?.from;
  const [form, setForm] = useState({ username: 'admin', password: 'password', confirm: '' });
  const [state, run] = useAction();

  if (user) return <Navigate to={from || '/calls'} replace />;

  const field = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (!isLogin && form.password !== form.confirm) throw new Error('Пароли не совпадают');
      const { token } = await api(isLogin ? '/auth/login' : '/auth/signup', {
        method: 'POST', body: { username: form.username, password: form.password },
      });
      await signIn(token);
    });
  };

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-head">
          <span className="brand-logo lg"><Icon name="flame" size={28} /></span>
          <h1>FireDispatch</h1>
          <p className="muted">Пульт пожарного диспетчера</p>
        </div>

        {from && (
          <div className="alert info"><Icon name="lock" size={16} />Войдите или зарегистрируйтесь, чтобы открыть эту страницу</div>
        )}

        <div className="tabs">
          <NavLink to="/login" replace state={location.state}>Вход</NavLink>
          <NavLink to="/signup" replace state={location.state}>Регистрация</NavLink>
        </div>

        <form className="form" onSubmit={submit}>
          <label>
            Логин
            <input autoComplete="username" required minLength={3} maxLength={50} autoFocus
              value={form.username} onChange={field('username')} />
          </label>
          <label>
            Пароль
            <input type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} required minLength={6}
              value={form.password} onChange={field('password')} />
          </label>
          {!isLogin && (
            <label>
              Повторите пароль
              <input type="password" autoComplete="new-password" required value={form.confirm} onChange={field('confirm')} />
            </label>
          )}
          <Feedback state={state} />
          <button className="btn btn-primary btn-block" disabled={state.busy}>
            {state.busy ? 'Подождите…' : isLogin ? 'Войти' : 'Создать аккаунт'}
          </button>
        </form>

        {isLogin && (
          <div className="demo">
            <span className="muted">Демо, пароль <code>password</code>:</span>
            {DEMO.map(([username, role]) => (
              <button key={username} type="button" className="chip"
                onClick={() => setForm({ ...form, username, password: 'password' })}>
                {username} · {role}
              </button>
            ))}
          </div>
        )}

        <Link to="/" className="back"><Icon name="back" size={16} />Пожарные части без входа</Link>
      </div>
    </div>
  );
}
