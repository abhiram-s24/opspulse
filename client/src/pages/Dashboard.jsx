import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { listServices, createService, deleteService } from '../api/services';
import StatusCard from '../components/StatusCard';
import ServiceForm from '../components/ServiceForm';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setServices(await listServices());
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load services');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000); // refresh every 30s
    return () => clearInterval(t);
  }, [load]);

  const add = async (body) => { await createService(body); await load(); };
  const remove = async (s) => {
    if (!window.confirm(`Delete ${s.name}?`)) return;
    await deleteService(s._id);
    await load();
  };

  return (
    <div className="page">
      <header className="topbar">
        <h1>OpsPulse</h1>
        <nav>
          <Link to="/">Services</Link>
          <Link to="/incidents">Incidents</Link>
          <span className="muted">{user?.name}</span>
          <button onClick={logout}>Log out</button>
        </nav>
      </header>

      <ServiceForm onCreate={add} />

      {loading && <p>Loading services...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && services.length === 0 && <p className="muted">No services yet. Add one above.</p>}
      <div className="grid">
        {services.map((s) => <StatusCard key={s._id} service={s} onDelete={remove} />)}
      </div>
    </div>
  );
}