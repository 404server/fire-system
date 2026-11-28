import { useEffect, useState } from 'react';
import { api, useAction } from '../../api';
import { Feedback, FormButtons, Icon, Loader, Modal } from '../../components/ui';

export default function Brigades() {
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(null);
  const [state, run] = useAction();

  const load = async () => {
    const [brigades, stations, trucks] = await Promise.all([api('/brigades'), api('/stations'), api('/trucks')]);
    setData({ brigades, stations, trucks });
  };

  useEffect(() => {
    run(load);
  }, []);

  const remove = (brigade) => confirm(`Удалить ${brigade.station.name} · ${brigade.name}?`) && run(async () => {
    await api(`/brigades/${brigade.id}`, { method: 'DELETE' });
    await load();
  }, `${brigade.station.name} · ${brigade.name} удалена`);

  if (!data) return state.error ? <Feedback state={state} /> : <Loader />;

  return (
    <>
      <div className="toolbar">
        <span className="muted">Всего бригад: {data.brigades.length}</span>
        <button className="btn btn-primary" onClick={() => setEditing({})}><Icon name="plus" size={16} />Добавить бригаду</button>
      </div>

      <Feedback state={state} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>ID</th><th>Бригада</th><th>Часть</th><th>Состав</th><th>Машина</th><th /></tr>
          </thead>
          <tbody>
            {data.brigades.map((b) => (
              <tr key={b.id}>
                <td className="muted">{b.id}</td>
                <td><b>{b.name}</b></td>
                <td>{b.station.name}</td>
                <td>{b.crewSize} чел.</td>
                <td>{b.truck ? <span className="chip">{b.truck.plateNumber}</span> : <span className="muted">без машины</span>}</td>
                <td className="actions">
                  <button className="icon-btn" title="Изменить" onClick={() => setEditing(b)}><Icon name="pencil" size={16} /></button>
                  <button className="icon-btn danger" title="Удалить" onClick={() => remove(b)}><Icon name="trash" size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <BrigadeForm brigade={editing} {...data} onClose={() => setEditing(null)}
          onSaved={async () => { setEditing(null); await load(); }} />
      )}
    </>
  );
}

function BrigadeForm({ brigade, brigades, stations, trucks, onClose, onSaved }) {
  const isNew = !brigade.id;
  const [form, setForm] = useState({
    name: brigade.name ?? '',
    crewSize: brigade.crewSize ?? 5,
    stationId: brigade.station?.id ?? stations[0]?.id ?? '',
    truckId: brigade.truck?.id ?? '',
  });
  const [state, run] = useAction();

  const field = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const takenTruckIds = brigades.filter((b) => b.truck && b.id !== brigade.id).map((b) => b.truck.id);
  const freeTrucks = trucks.filter((t) => !takenTruckIds.includes(t.id));

  const submit = (e) => {
    e.preventDefault();
    const body = { name: form.name, crewSize: Number(form.crewSize), truckId: form.truckId ? Number(form.truckId) : null };
    run(async () => {
      if (isNew) await api(`/stations/${form.stationId}/brigades`, { method: 'POST', body });
      else await api(`/brigades/${brigade.id}`, { method: 'PUT', body });
      await onSaved();
    });
  };

  return (
    <Modal title={isNew ? 'Новая бригада' : `${brigade.station.name} · ${brigade.name}`} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Название *<input required autoFocus value={form.name} onChange={field('name')} /></label>
        <label>Состав, человек *<input type="number" min={1} required value={form.crewSize} onChange={field('crewSize')} /></label>
        <label>
          Пожарная часть
          <select value={form.stationId} onChange={field('stationId')} disabled={!isNew}>
            {stations.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.address}</option>)}
          </select>
        </label>
        <label>
          Машина (у машины может быть только одна бригада)
          <select value={form.truckId} onChange={field('truckId')}>
            <option value="">— без машины —</option>
            {freeTrucks.map((t) => <option key={t.id} value={t.id}>{t.plateNumber} — {t.model}</option>)}
          </select>
        </label>
        <Feedback state={state} />
        <FormButtons busy={state.busy} onCancel={onClose} />
      </form>
    </Modal>
  );
}
