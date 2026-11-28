import { useEffect, useState } from 'react';
import { api, useAction } from '../../api';
import { Feedback, FormButtons, Icon, Loader, Modal } from '../../components/ui';

export default function Trucks() {
  const [trucks, setTrucks] = useState(null);
  const [brigades, setBrigades] = useState([]);
  const [editing, setEditing] = useState(null);
  const [state, run] = useAction();

  const load = async () => {
    const [t, b] = await Promise.all([api('/trucks'), api('/brigades')]);
    setTrucks(t);
    setBrigades(b);
  };

  useEffect(() => {
    run(load);
  }, []);

  const remove = (truck) => confirm(`Удалить машину ${truck.plateNumber}?`) && run(async () => {
    await api(`/trucks/${truck.id}`, { method: 'DELETE' });
    await load();
  }, `Машина ${truck.plateNumber} удалена`);

  if (!trucks) return state.error ? <Feedback state={state} /> : <Loader />;

  const brigadeOf = (truck) => brigades.find((b) => b.truck?.id === truck.id);

  return (
    <>
      <div className="toolbar">
        <span className="muted">Всего машин: {trucks.length}</span>
        <button className="btn btn-primary" onClick={() => setEditing({})}><Icon name="plus" size={16} />Добавить машину</button>
      </div>

      <Feedback state={state} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>ID</th><th>Номер</th><th>Модель</th><th>Вода, л</th><th>Закреплена за</th><th /></tr>
          </thead>
          <tbody>
            {trucks.map((t) => (
              <tr key={t.id}>
                <td className="muted">{t.id}</td>
                <td><b>{t.plateNumber}</b></td>
                <td>{t.model}</td>
                <td>{t.waterCapacity}</td>
                <td>
                  {brigadeOf(t)
                    ? <span className="chip">{brigadeOf(t).station.name} · {brigadeOf(t).name}</span>
                    : <span className="muted">в резерве</span>}
                </td>
                <td className="actions">
                  <button className="icon-btn" title="Изменить" onClick={() => setEditing(t)}><Icon name="pencil" size={16} /></button>
                  <button className="icon-btn danger" title="Удалить" onClick={() => remove(t)}><Icon name="trash" size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <TruckForm truck={editing} onClose={() => setEditing(null)}
          onSaved={async () => { setEditing(null); await load(); }} />
      )}
    </>
  );
}

function TruckForm({ truck, onClose, onSaved }) {
  const isNew = !truck.id;
  const [form, setForm] = useState({
    plateNumber: truck.plateNumber ?? '', model: truck.model ?? '', waterCapacity: truck.waterCapacity ?? 4000,
  });
  const [state, run] = useAction();

  const field = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const body = { ...form, waterCapacity: Number(form.waterCapacity) };
    run(async () => {
      if (isNew) await api('/trucks', { method: 'POST', body });
      else await api(`/trucks/${truck.id}`, { method: 'PUT', body });
      await onSaved();
    });
  };

  return (
    <Modal title={isNew ? 'Новая машина' : `Машина ${truck.plateNumber}`} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Госномер *<input required autoFocus value={form.plateNumber} onChange={field('plateNumber')} /></label>
        <label>Модель *<input required value={form.model} onChange={field('model')} /></label>
        <label>Запас воды, л *<input type="number" min={0} required value={form.waterCapacity} onChange={field('waterCapacity')} /></label>
        <Feedback state={state} />
        <FormButtons busy={state.busy} onCancel={onClose} />
      </form>
    </Modal>
  );
}
