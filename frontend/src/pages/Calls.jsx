import { useEffect, useState } from 'react';
import { api, useAction } from '../api';
import { useAuth } from '../auth';
import { Feedback, FormButtons, Icon, Loader, Modal } from '../components/ui';

const STATUSES = { NEW: 'Новый', DISPATCHED: 'Выехали', ON_SCENE: 'На месте', CLOSED: 'Закрыт' };
const STEPS = Object.keys(STATUSES);

const NEXT = {
  NEW: ['DISPATCHED', 'Отправить бригады'],
  DISPATCHED: ['ON_SCENE', 'Прибыли на место'],
  ON_SCENE: ['CLOSED', 'Закрыть вызов'],
};

const formatTime = (iso) =>
  new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export default function Calls() {
  const { user } = useAuth();
  const isAdmin = user.role === 'ADMIN';
  const [calls, setCalls] = useState(null);
  const [brigades, setBrigades] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [form, setForm] = useState(null);
  const [state, run] = useAction();

  const load = async () => {
    const [c, b] = await Promise.all([api('/calls'), api('/brigades')]);
    setCalls(c.reverse());
    setBrigades(b);
  };

  useEffect(() => {
    run(load);
  }, []);

  const setStatus = (call, status) => {
    if (status === 'DISPATCHED' && call.brigades.length === 0) {
      setForm({ mode: 'dispatch', call });
      return;
    }
    run(async () => {
      const updated = await api(`/calls/${call.id}`, { method: 'PATCH', body: { status } });
      setCalls(calls.map((c) => (c.id === updated.id ? updated : c)));
    });
  };

  const remove = (call) => confirm(`Удалить вызов #${call.id}?`) && run(async () => {
    await api(`/calls/${call.id}`, { method: 'DELETE' });
    await load();
  }, `Вызов #${call.id} удалён`);

  if (!calls) return state.error ? <Feedback state={state} /> : <Loader />;

  const visible = filter === 'ALL' ? calls : calls.filter((c) => c.status === filter);
  const count = (status) => calls.filter((c) => c.status === status).length;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Вызовы</h1>
          <p className="muted">Принимайте вызовы, отправляйте бригады и ведите вызов до закрытия</p>
        </div>
        <button className="btn btn-primary" onClick={() => setForm({ mode: 'new' })}>
          <Icon name="plus" size={16} />Новый вызов
        </button>
      </div>

      <div className="filters">
        <button className={`filter ${filter === 'ALL' ? 'active' : ''}`} onClick={() => setFilter('ALL')}>
          Все<span className="count">{calls.length}</span>
        </button>
        {STEPS.map((status) => (
          <button key={status} className={`filter ${filter === status ? 'active' : ''}`} onClick={() => setFilter(status)}>
            <span className={`dot ${status}`} />{STATUSES[status]}<span className="count">{count(status)}</span>
          </button>
        ))}
      </div>

      <Feedback state={state} />
      {visible.length === 0 && <div className="empty">Вызовов с таким статусом нет</div>}

      <div className="calls">
        {visible.map((c) => (
          <article key={c.id} className={`card call ${c.status}`}>
            <div className="call-top">
              <span className="call-id">#{c.id}</span>
              <span className={`badge ${c.status}`}>{STATUSES[c.status]}</span>
              <div className="call-actions">
                <button className="icon-btn" title="Изменить" onClick={() => setForm({ mode: 'edit', call: c })}>
                  <Icon name="pencil" size={16} />
                </button>
                {isAdmin && (
                  <button className="icon-btn danger" title="Удалить" disabled={state.busy} onClick={() => remove(c)}>
                    <Icon name="trash" size={16} />
                  </button>
                )}
              </div>
            </div>

            <h3>{c.address}</h3>
            {c.description && <p className="call-desc">{c.description}</p>}
            <div className="meta">
              {c.callerPhone && <span><Icon name="phone" size={14} />{c.callerPhone}</span>}
              <span><Icon name="clock" size={14} />{formatTime(c.createdAt)}</span>
            </div>

            <div className="call-foot">
              <div className="call-brigades">
                {c.brigades.map((b) => <span key={b.id} className="chip">{b.station.name} · {b.name}</span>)}
                {c.brigades.length === 0 && <span className="muted">Бригады не назначены</span>}
              </div>

              <div className="steps">
                {STEPS.map((status, i) => (
                  <button key={status} disabled={state.busy || status === c.status} onClick={() => setStatus(c, status)}
                    className={`step${i <= STEPS.indexOf(c.status) ? ' done' : ''}${status === c.status ? ' current' : ''}`}>
                    {STATUSES[status]}
                  </button>
                ))}
              </div>

              {NEXT[c.status] && (
                <button className={`btn btn-next ${NEXT[c.status][0]}`} disabled={state.busy}
                  onClick={() => setStatus(c, NEXT[c.status][0])}>
                  {NEXT[c.status][1]}<Icon name="next" size={16} />
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {form && (
        <CallForm {...form} brigades={brigades} onClose={() => setForm(null)}
          onSaved={async () => { setForm(null); await load(); }} />
      )}
    </>
  );
}

function CallForm({ mode, call, brigades, onClose, onSaved }) {
  const [form, setForm] = useState({
    address: call?.address ?? '',
    callerPhone: call?.callerPhone ?? '',
    description: call?.description ?? '',
    brigadeIds: call?.brigades.map((b) => b.id) ?? [],
  });
  const [state, run] = useAction();

  const field = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const toggleBrigade = (id) => setForm({
    ...form,
    brigadeIds: form.brigadeIds.includes(id) ? form.brigadeIds.filter((x) => x !== id) : [...form.brigadeIds, id],
  });

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (mode === 'dispatch' && form.brigadeIds.length === 0) throw new Error('Выберите хотя бы одну бригаду');
      const body = { address: form.address, callerPhone: form.callerPhone || null, description: form.description || null };
      if (mode === 'new') {
        await api('/calls', { method: 'POST', body });
      } else {
        const status = mode === 'dispatch' ? 'DISPATCHED' : call.status;
        await api(`/calls/${call.id}`, { method: 'PUT', body: { ...body, status, brigadeIds: form.brigadeIds } });
      }
      await onSaved();
    });
  };

  const titles = { new: 'Новый вызов', edit: `Вызов #${call?.id}`, dispatch: `Кого отправить на вызов #${call?.id}?` };
  const buttons = { new: 'Принять вызов', edit: 'Сохранить', dispatch: 'Отправить' };

  return (
    <Modal title={titles[mode]} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        {mode === 'dispatch' ? (
          <p className="hint muted"><Icon name="pin" size={14} />{call.address}</p>
        ) : (
          <>
            <label>Адрес *<input required autoFocus value={form.address} onChange={field('address')} /></label>
            <label>Телефон заявителя<input type="tel" value={form.callerPhone} onChange={field('callerPhone')} /></label>
            <label>Что случилось<textarea rows={3} value={form.description} onChange={field('description')} /></label>
          </>
        )}

        {mode === 'new' ? (
          <p className="hint muted">Вызов создаётся со статусом «Новый», бригады отправляются следующим шагом.</p>
        ) : (
          <fieldset className="picker">
            <legend>Бригады на вызове · {form.brigadeIds.length}</legend>
            {brigades.map((b) => (
              <label key={b.id} className="pick">
                <input type="checkbox" checked={form.brigadeIds.includes(b.id)} onChange={() => toggleBrigade(b.id)} />
                <span><b>{b.station.name}</b> · {b.name}<small>{b.crewSize} чел.{b.truck ? ` · ${b.truck.plateNumber}` : ''}</small></span>
              </label>
            ))}
          </fieldset>
        )}

        <Feedback state={state} />
        <FormButtons busy={state.busy} onCancel={onClose} label={buttons[mode]} />
      </form>
    </Modal>
  );
}
