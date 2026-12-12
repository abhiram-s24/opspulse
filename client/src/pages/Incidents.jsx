import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listIncidents, updateIncident, addIncidentNote } from '../api/services';

export default function Incidents() {
  const [status, setStatus] = useState('open');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setResult(await listIncidents({ status: status || undefined, page, limit: 10 }));
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load incidents');
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => { load(); }, [load]);

  const changeSeverity = async (inc, severity) => { await updateIncident(inc._id, severity); load(); };
  const addNote = async (inc) => {
    const text = window.prompt('Note');
    if (!text || !text.trim()) return;
    await addIncidentNote(inc._id, text.trim());
    load();
  };

  return (
    <div className="page">
      <p><Link to="/">&larr; Back</Link></p>
      <h2>Incidents</h2>
      <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
        <option value="open">Open</option>
        <option value="resolved">Resolved</option>
        <option value="">All</option>
      </select>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && result.data.length === 0 && <p className="muted">No incidents found.</p>}

      <table>
        <thead><tr><th>Service</th><th>Started</th><th>Resolved</th><th>Severity</th><th>Notes</th><th></th></tr></thead>
        <tbody>
          {result.data.map((i) => (
            <tr key={i._id}>
              <td>{i.service?.name || 'Deleted service'}</td>
              <td>{new Date(i.startedAt).toLocaleString()}</td>
              <td>{i.resolvedAt ? new Date(i.resolvedAt).toLocaleString() : <span className="badge down">OPEN</span>}</td>
              <td>
                <select value={i.severity} onChange={(e) => changeSeverity(i, e.target.value)}>
                  <option>low</option><option>medium</option><option>high</option>
                </select>
              </td>
              <td>{i.notes.map((n, k) => <div key={k} className="muted">{n.text}</div>)}</td>
              <td><button onClick={() => addNote(i)}>Add note</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pager">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {result.page || 1} of {result.pages || 1}</span>
        <button disabled={page >= result.pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}