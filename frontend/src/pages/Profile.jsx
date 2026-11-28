import { useState } from 'react';
import { api, useAction } from '../api';
import { useAuth } from '../auth';
import { Feedback, Icon } from '../components/ui';

const NO_PASSWORDS = { currentPassword: '', newPassword: '', confirm: '' };

export default function Profile() {
  const { user, signIn } = useAuth();
  const [username, setUsername] = useState(user.username);
  const [passwords, setPasswords] = useState(NO_PASSWORDS);
  const [renameState, runRename] = useAction();
  const [passwordState, runPassword] = useAction();

  const rename = (e) => {
    e.preventDefault();
    runRename(async () => {
      const { token } = await api('/users/me', { method: 'PATCH', body: { username } });
      await signIn(token);
    }, 'Логин изменён');
  };

  const changePassword = (e) => {
    e.preventDefault();
    runPassword(async () => {
      if (passwords.newPassword !== passwords.confirm) throw new Error('Новые пароли не совпадают');
      const { currentPassword, newPassword } = passwords;
      await api('/users/me/password', { method: 'PATCH', body: { currentPassword, newPassword } });
      setPasswords(NO_PASSWORDS);
    }, 'Пароль изменён');
  };

  const field = (name) => (e) => setPasswords({ ...passwords, [name]: e.target.value });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Профиль</h1>
          <p className="muted">Данные аккаунта и безопасность</p>
        </div>
      </div>

      <div className="profile">
        <aside className="card profile-card">
          <span className="avatar xl">{user.username[0].toUpperCase()}</span>
          <h2>{user.username}</h2>
          <span className={`role ${user.role}`}><Icon name="shield" size={14} />{user.role}</span>
          <dl>
            <dt>ID</dt><dd>{user.id}</dd>
            <dt>Логин</dt><dd>{user.username}</dd>
            <dt>Привилегии</dt>
            <dd className="chips">{user.privileges.map((p) => <span key={p} className="chip">{p}</span>)}</dd>
          </dl>
        </aside>

        <div className="stack">
          <form className="card form" onSubmit={rename}>
            <h2>Сменить логин</h2>
            <label>
              Новый логин
              <input value={username} onChange={(e) => setUsername(e.target.value)} minLength={3} maxLength={50} required />
            </label>
            <Feedback state={renameState} />
            <div><button className="btn btn-primary" disabled={renameState.busy}>{renameState.busy ? 'Сохранение…' : 'Сохранить логин'}</button></div>
          </form>

          <form className="card form" onSubmit={changePassword}>
            <h2>Сменить пароль</h2>
            <label>
              Текущий пароль
              <input type="password" autoComplete="current-password" required
                value={passwords.currentPassword} onChange={field('currentPassword')} />
            </label>
            <div className="form-row">
              <label>
                Новый пароль
                <input type="password" autoComplete="new-password" required minLength={6}
                  value={passwords.newPassword} onChange={field('newPassword')} />
              </label>
              <label>
                Повторите новый
                <input type="password" autoComplete="new-password" required
                  value={passwords.confirm} onChange={field('confirm')} />
              </label>
            </div>
            <Feedback state={passwordState} />
            <div><button className="btn btn-primary" disabled={passwordState.busy}>{passwordState.busy ? 'Сохранение…' : 'Сменить пароль'}</button></div>
          </form>
        </div>
      </div>
    </>
  );
}
