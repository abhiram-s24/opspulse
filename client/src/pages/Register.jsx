import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      setErrors(data?.errors?.length ? data.errors.map((x) => x.message) : [data?.message || 'Registration failed']);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-card">
      <h1>OpsPulse</h1>
      <h2>Create account</h2>
      <form onSubmit={onSubmit}>
        <input placeholder="Name" required value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input type="email" placeholder="Email" required value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Password (min 8 characters)" required value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {errors.map((m) => <p key={m} className="error">{m}</p>)}
        <button disabled={submitting}>{submitting ? 'Creating...' : 'Register'}</button>
      </form>
      <p>Have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}