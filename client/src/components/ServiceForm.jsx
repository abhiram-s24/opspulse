import { useState } from 'react';

export default function ServiceForm({ onCreate }) {
  const [form, setForm] = useState({ name: '', url: '', intervalMin: 5, expectedStatus: 200 });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      await onCreate({ ...form, intervalMin: Number(form.intervalMin), expectedStatus: Number(form.expectedStatus) });
      setForm({ name: '', url: '', intervalMin: 5, expectedStatus: 200 });
    } catch (err) {
      const d = err.response?.data;
      setErrors(d?.errors?.length ? d.errors.map((x) => x.message) : [d?.message || 'Could not add service']);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="inline-form" onSubmit={submit}>
      <input placeholder="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input placeholder="https://example.com" required value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
      <input type="number" min="1" max="60" title="Interval (minutes)" value={form.intervalMin} onChange={(e) => setForm({ ...form, intervalMin: e.target.value })} />
      <button disabled={busy}>{busy ? 'Adding...' : 'Add service'}</button>
      {errors.map((m) => <p key={m} className="error">{m}</p>)}
    </form>
  );
}