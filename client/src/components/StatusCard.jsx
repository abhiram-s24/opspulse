import { Link } from 'react-router-dom';

export default function StatusCard({ service, onDelete }) {
  const failing = service.consecutiveFailures > 0;
  const status = !service.lastCheckedAt ? 'pending' : failing ? 'down' : 'up';
  return (
    <div className={`card status-${status}`}>
      <div className="card-head">
        <Link to={`/services/${service._id}`}><strong>{service.name}</strong></Link>
        <span className={`badge ${status}`}>{status.toUpperCase()}</span>
      </div>
      <p className="muted">{service.url}</p>
      <p className="muted">Every {service.intervalMin} min</p>
      <button className="danger" onClick={() => onDelete(service)}>Delete</button>
    </div>
  );
}