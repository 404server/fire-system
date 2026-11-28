import { useEffect, useState } from 'react';
import { api, useAction } from '../../api';
import { Feedback, FormButtons, Icon, Loader, Modal } from '../../components/ui';

export default function Stations() {
  const [stations, setStations] = useState(null);
  const [brigades, setBrigades] = useState([]);
  const [editing, setEditing] = useState(null);
  const [state, run] = useAction();

  const load = async () => {
    const [s, b] = await Promise.all([api('/stations'), api('/brigades')]);
    setStations(s);
    setBrigades(b);
  };

  useEffect(() => {
    run(load);
  }, []);

  const remove = (station) => confirm(`Удалить ${station.name}?`) && run(async () => {
    await api(`/stations/${station.id}`, { method: 'DELETE' });
    await load();
  }, `${station.name} удалена`);

  if (!stations) return state.error ? <Feedback state={state} /> : <Loader />;

  return (
    <>
      <div className="toolbar">
        <span className="muted">Всего частей: {stations.length}</span>
        <button className="btn btn-primary" onClick={() => setEditing({})}><Icon name="plus" size={16} />Добавить часть</button>
      </div>

      <Feedback state={state} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>ID</th><th>Название</th><th>Адрес</th><th>Бригад</th><th /></tr>
          </thead>
          <tbody>
            {stations.map((s) => (
              <tr key={s.id}>
                <td className="muted">{s.id}</td>
                <td><b>{s.name}</b></td>
                <td>{s.address}</td>
                <td>{brigades.filter((b) => b.station.id === s.id).length}</td>
                <td className="actions">
                  <button className="icon-btn" title="Изменить" onClick={() => setEditing(s)}><Icon name="pencil" size={16} /></button>
                  <button className="icon-btn danger" title="Удалить" onClick={() => remove(s)}><Icon name="trash" size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <StationForm station={editing} onClose={() => setEditing(null)}
          onSaved={async () => { setEditing(null); await load(); }} />
      )}
    </>
  );
}

function StationForm({ station, onClose, onSaved }) {
  const isNew = !station.id;
  const [form, setForm] = useState({ name: station.name ?? '', address: station.address ?? '' });
  const [state, run] = useAction();

  const field = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (isNew) await api('/stations', { method: 'POST', body: form });
      else await api(`/stations/${station.id}`, { method: 'PUT', body: form });
      await onSaved();
    });
  };

  return (
    <Modal title={isNew ? 'Новая часть' : `Изменить ${station.name}`} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Название *<input required autoFocus value={form.name} onChange={field('name')} /></label>
        <label>Адрес *<input required value={form.address} onChange={field('address')} /></label>
        <Feedback state={state} />
        <FormButtons busy={state.busy} onCancel={onClose} />
      </form>
    </Modal>
  );
}
