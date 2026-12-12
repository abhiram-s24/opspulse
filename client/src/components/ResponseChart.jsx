import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

export default function ResponseChart({ checks }) {
  // API returns newest first; the chart needs oldest first
  const data = [...checks].reverse().map((c) => ({
    time: new Date(c.checkedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    ms: c.responseMs,
  }));
  if (data.length === 0) return <p className="muted">No checks yet. The first one runs within a minute.</p>;
  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis unit=" ms" />
          <Tooltip />
          <Line type="monotone" dataKey="ms" stroke="#2563eb" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}