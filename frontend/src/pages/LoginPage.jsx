import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const DEMO_ACCOUNTS = [
    { username: 'ranger_mehta', role: 'Forest Official', desc: 'Gir East Range' },
    { username: 'ramesh_v1', role: 'Villager', desc: 'Sasan Gir' },
    { username: 'admin', role: 'Administrator', desc: 'Full Access' },
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.username, form.password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1a3a1a 0%, #2d6a2d 50%, #1a3a1a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32, color: 'white' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🌿</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Gir Forest</h1>
          <p style={{ fontSize: 13, opacity: 0.8 }}>Human-Wildlife Conflict Mitigation System</p>
          <p style={{ fontSize: 11, opacity: 0.5, marginTop: 4 }}>Powered by IBM Bob · IBM Granite AI · IBM Cloud</p>
        </div>

        {/* Login Card */}
        <div className="card" style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: 'var(--green)' }}>Sign In</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Username or Email</label>
              <input className="form-control" value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} placeholder="Enter username" autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-control" type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="Enter password" />
            </div>
            {error && <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 6, padding: '8px 12px', color: '#dc2626', fontSize: 13, marginBottom: 14 }}>{error}</div>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading || !form.username || !form.password}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* Demo accounts */}
        <div className="card" style={{ background: 'rgba(255,255,255,0.92)' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
            🔑 Demo Accounts (password: <code style={{ background: '#f0fdf4', padding: '1px 6px', borderRadius: 3, color: 'var(--green)' }}>demo1234</code>)
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {DEMO_ACCOUNTS.map(acc => (
              <button key={acc.username} className="btn btn-secondary" style={{ textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                onClick={() => setForm({ username: acc.username, password: 'demo1234' })}>
                <div>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{acc.username}</span>
                  <span style={{ color: 'var(--muted)', fontSize: 11, marginLeft: 8 }}>{acc.desc}</span>
                </div>
                <span style={{ fontSize: 11, background: '#d1fae5', color: '#065f46', padding: '2px 8px', borderRadius: 99 }}>{acc.role}</span>
              </button>
            ))}
          </div>
        </div>

        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: 11, marginTop: 16 }}>
          Forest Department Helpline: 1926 | Gujarat Forest Department
        </p>
      </div>
    </div>
  );
}
