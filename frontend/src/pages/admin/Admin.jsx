import { useState } from 'react';
import Brigades from './Brigades';
import Stations from './Stations';
import Trucks from './Trucks';

const TABS = [
  { key: 'stations', label: 'Части', Section: Stations },
  { key: 'brigades', label: 'Бригады', Section: Brigades },
  { key: 'trucks', label: 'Машины', Section: Trucks },
];

export default function Admin() {
  const [tab, setTab] = useState('stations');
  const { Section } = TABS.find((t) => t.key === tab);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Управление</h1>
          <p className="muted">Части, бригады и машины. Раздел доступен только роли ADMIN.</p>
        </div>
      </div>

      <div className="filters">
        {TABS.map((t) => (
          <button key={t.key} className={`filter ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <Section />
    </>
  );
}
