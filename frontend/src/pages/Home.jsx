import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api';
import { useAuth } from '../auth';
import { Icon, Loader } from '../components/ui';

export default function Home() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/stations'), api('/brigades')])
      .then(([stations, brigades]) => setData({ stations, brigades }))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error"><Icon name="alert" size={16} />{error}</div>;
  if (!data) return <Loader />;

  const { stations, brigades } = data;

  return (
    <>
      <div className="grid">
        {stations.map((s) => (
          <article className="card" key={s.id}>
            <div className="station-head">
              <h3>{s.name}</h3>
              <span className="muted"><Icon name="pin" size={14} />{s.address}</span>
            </div>
            <ul className="brigade-list">
              {brigades.filter((b) => b.station.id === s.id).map((b) => (
                <li key={b.id}>
                  <div>
                    <b>{b.name}</b>
                    <small><Icon name="users" size={13} />{b.crewSize} чел.</small>
                  </div>
                  {b.truck
                    ? <span className="tag" title={b.truck.model}><Icon name="truck" size={13} />{b.truck.plateNumber}</span>
                    : <span className="tag tag-empty">без машины</span>}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  );
}
