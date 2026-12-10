import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  return (
    <div style={{ padding: 24 }}>
      <h1>Dashboard</h1>
      <p>Signed in as {user?.name} ({user?.email})</p>
      <button onClick={logout}>Log out</button>
    </div>
  );
}