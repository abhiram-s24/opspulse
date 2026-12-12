import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getService, getChecks } from '../api/services';
import ResponseChart from '../components/ResponseChart';

export default function ServiceDetail() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [checks, setChecks] = useState({ data: [], page: 1, pages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([getService(id), getChecks(id, page, 20)])
      .then(([s, c]) => { setService(s); setChecks(c); setError(''); })
      .catch((err) => setError(err.response?.data?.message || 'Could not load service'))
      .finally(() => setLoading(false));
  }, [id, page]);

  const up = checks.data.filter((c) => c.status === 'up').length;
  const uptime = checks.data.length ? ((up / checks.data.length) * 100).toFixed(1) : null;

  return (
    <div className="page">
      <p><Link to="/">&larr; Back</Link></p>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {service && (
        <>
          <h2>{service.name}</h2>
          <p className="muted">{service.url}</p>
          <p>Uptime on this page: <strong>{uptime === null ? 'n/a' : `${uptime}%`}</strong> ({checks.total} checks stored)</p>
          <ResponseChart checks={checks.data} />
          <h3>Check history</h3>
          <table>
            <thead><tr><th>Time</th><th>Status</th><th>Code</th><th>Response</th><th>Error</th></tr></thead>
            <tbody>
              {checks.data.map((c) => (
                <tr key={c._id}>
                  <td>{new Date(c.checkedAt).toLocaleString()}</td>
                  <td><span className={`badge ${c.status}`}>{c.status}</span></td>
                  <td>{c.statusCode ?? '-'}</td>
                  <td>{c.responseMs} ms</td>
                  <td>{c.error || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {checks.data.length === 0 && <p className="muted">No checks yet.</p>}
          <div className="pager">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {checks.page} of {checks.pages || 1}</span>
            <button disabled={page >= checks.pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </>
      )}
    </div>
  );
}