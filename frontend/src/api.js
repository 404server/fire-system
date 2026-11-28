import { useState } from 'react';

const TOKEN_KEY = 'token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new Error('Сервер недоступен');
  }

  if (res.status === 401 && token) {
    setToken(null);
    window.location.reload();
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.detail || `Ошибка ${res.status}`);
  return data;
}

export function useAction() {
  const [state, setState] = useState({ busy: false, error: '', ok: '' });
  const run = async (action, okMessage = '') => {
    setState({ busy: true, error: '', ok: '' });
    try {
      await action();
      setState({ busy: false, error: '', ok: okMessage });
    } catch (e) {
      setState({ busy: false, error: e.message, ok: '' });
    }
  };
  return [state, run];
}
